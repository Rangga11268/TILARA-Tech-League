import type {
  BankMutationInput,
  MerchantTier,
  PjpSettlementInput,
  PosOrderInput,
  ReconciliationStatus,
} from "../../../../../packages/shared/src";
import { calculateExpectedMdr } from "./mdrOct2026.ts";

export interface ReconciledRowDraft {
  order_code: string;
  occurred_at: string;
  cashier_name: string;
  pjp_provider: PosOrderInput["pjp_provider"];
  rrn: string | null;
  pos_amount_idr: number;
  pjp_gross_idr: number;
  expected_mdr_idr: number;
  actual_mdr_idr: number;
  mdr_variance_idr: number;
  bank_settled_idr: number;
  shortfall_idr: number;
  cash_refund_idr: number;
  status: ReconciliationStatus;
  explanation: string;
  bi_rule_applied: string;
}

export interface ReconciliationSummary {
  items: ReconciledRowDraft[];
  totalPosIdr: number;
  totalExpectedNetIdr: number;
  totalBankSettledIdr: number;
  totalShortfallIdr: number;
  anomalyCount: number;
  countsByStatus: Record<ReconciliationStatus, number>;
  quishingDeskWarnings: Array<{ cashierName: string; unmatchedCount: number }>;
}

/**
 * Deterministic 3-Way Reconciliation Engine:
 * Matches POS Orders <-> Multi-PJP Settlements <-> Bank Mutations (T+1/T+2),
 * validates BI tiered MDR rules, and flags fake receipts, unsettled payouts,
 * MDR overcharges, unauthorized cash refunds, and cashier quishing spikes.
 */
export function runThreeWayReconciliation(params: {
  tier: MerchantTier;
  posOrders: PosOrderInput[];
  pjpSettlements: PjpSettlementInput[];
  bankMutations: BankMutationInput[];
}): ReconciliationSummary {
  const { tier, posOrders, pjpSettlements, bankMutations } = params;

  const pjpByOrder = new Map<string, PjpSettlementInput>();
  const usedPjpRrn = new Set<string>();
  for (const p of pjpSettlements) {
    if (p.order_code) {
      pjpByOrder.set(p.order_code.trim().toUpperCase(), p);
    }
  }

  const bankByRrn = new Map<string, BankMutationInput>();
  for (const b of bankMutations) {
    if (b.rrn) {
      bankByRrn.set(b.rrn.trim().toUpperCase(), b);
    }
  }

  const countsByStatus: Record<ReconciliationStatus, number> = {
    MATCHED: 0,
    MDR_OVERCHARGE: 0,
    UNSETTLED_T2: 0,
    FAKE_RECEIPT_NO_PJP: 0,
    SUSPECT_CASH_REFUND: 0,
    AMOUNT_MISMATCH: 0,
  };

  const unmatchedByCashier = new Map<string, number>();

  const items: ReconciledRowDraft[] = posOrders.map((pos) => {
    const orderKey = pos.order_code.trim().toUpperCase();
    let matchedPjp = pjpByOrder.get(orderKey);

    // Fallback: match by provider + exact gross amount if order_code was omitted in PJP export
    if (!matchedPjp) {
      matchedPjp = pjpSettlements.find(
        (p) =>
          !usedPjpRrn.has(p.rrn) &&
          p.pjp_provider === pos.pjp_provider &&
          p.gross_amount_idr === pos.amount_idr
      );
    }

    if (matchedPjp) {
      usedPjpRrn.add(matchedPjp.rrn);
    }

    const mdrInfo = calculateExpectedMdr(pos.amount_idr, tier);
    const expectedNet = pos.amount_idr - mdrInfo.expectedMdrIdr;
    const cashRefund = Math.max(0, Math.round(pos.cash_refund_idr ?? 0));

    // Case 1: No PJP settlement record at all -> FAKE_RECEIPT_NO_PJP
    if (!matchedPjp) {
      unmatchedByCashier.set(
        pos.cashier_name,
        (unmatchedByCashier.get(pos.cashier_name) ?? 0) + 1
      );
      countsByStatus.FAKE_RECEIPT_NO_PJP += 1;
      return {
        order_code: pos.order_code,
        occurred_at: pos.occurred_at,
        cashier_name: pos.cashier_name,
        pjp_provider: pos.pjp_provider,
        rrn: null,
        pos_amount_idr: pos.amount_idr,
        pjp_gross_idr: 0,
        expected_mdr_idr: mdrInfo.expectedMdrIdr,
        actual_mdr_idr: 0,
        mdr_variance_idr: 0,
        bank_settled_idr: 0,
        shortfall_idr: expectedNet,
        cash_refund_idr: cashRefund,
        status: "FAKE_RECEIPT_NO_PJP",
        explanation: `Order ${pos.order_code} tercatat lunas di POS (${pos.pjp_provider} Rp ${pos.amount_idr.toLocaleString("id-ID")}), namun tidak ditemukan RRN di laporan PJP maupun mutasi bank. Indikasi kuat struk editan AI atau stiker QRIS ditimpa.`,
        bi_rule_applied: mdrInfo.biRuleLabel,
      };
    }

    const rrnKey = matchedPjp.rrn.trim().toUpperCase();
    const matchedBank = bankByRrn.get(rrnKey);
    const bankSettled = matchedBank ? matchedBank.credited_amount_idr : 0;
    const actualMdr = matchedPjp.mdr_deducted_idr;
    const mdrVariance = actualMdr - mdrInfo.expectedMdrIdr;

    // Case 2: POS amount differs from PJP gross amount
    if (matchedPjp.gross_amount_idr !== pos.amount_idr) {
      const shortfall = Math.max(0, expectedNet - bankSettled);
      countsByStatus.AMOUNT_MISMATCH += 1;
      return {
        order_code: pos.order_code,
        occurred_at: pos.occurred_at,
        cashier_name: pos.cashier_name,
        pjp_provider: pos.pjp_provider,
        rrn: matchedPjp.rrn,
        pos_amount_idr: pos.amount_idr,
        pjp_gross_idr: matchedPjp.gross_amount_idr,
        expected_mdr_idr: mdrInfo.expectedMdrIdr,
        actual_mdr_idr: actualMdr,
        mdr_variance_idr: mdrVariance,
        bank_settled_idr: bankSettled,
        shortfall_idr: shortfall,
        cash_refund_idr: cashRefund,
        status: "AMOUNT_MISMATCH",
        explanation: `Nominal POS Rp ${pos.amount_idr.toLocaleString("id-ID")} berbeda dengan nominal tercatat di PJP Rp ${matchedPjp.gross_amount_idr.toLocaleString("id-ID")} (RRN ${matchedPjp.rrn}).`,
        bi_rule_applied: mdrInfo.biRuleLabel,
      };
    }

    // Case 3: Settled in PJP, but bank mutation is Rp 0 -> UNSETTLED_T2
    if (!matchedBank || bankSettled === 0) {
      countsByStatus.UNSETTLED_T2 += 1;
      return {
        order_code: pos.order_code,
        occurred_at: pos.occurred_at,
        cashier_name: pos.cashier_name,
        pjp_provider: pos.pjp_provider,
        rrn: matchedPjp.rrn,
        pos_amount_idr: pos.amount_idr,
        pjp_gross_idr: matchedPjp.gross_amount_idr,
        expected_mdr_idr: mdrInfo.expectedMdrIdr,
        actual_mdr_idr: actualMdr,
        mdr_variance_idr: mdrVariance,
        bank_settled_idr: 0,
        shortfall_idr: expectedNet,
        cash_refund_idr: cashRefund,
        status: "UNSETTLED_T2",
        explanation: `Tercatat lunas di ${pos.pjp_provider} (RRN ${matchedPjp.rrn}), tetapi dana bersih Rp ${expectedNet.toLocaleString("id-ID")} belum masuk ke mutasi rekening bank hingga T+2.`,
        bi_rule_applied: mdrInfo.biRuleLabel,
      };
    }

    // Case 4: Unauthorized cash refund taken from drawer even though QRIS settled
    if (cashRefund > 0 && !pos.refund_approved_by) {
      countsByStatus.SUSPECT_CASH_REFUND += 1;
      return {
        order_code: pos.order_code,
        occurred_at: pos.occurred_at,
        cashier_name: pos.cashier_name,
        pjp_provider: pos.pjp_provider,
        rrn: matchedPjp.rrn,
        pos_amount_idr: pos.amount_idr,
        pjp_gross_idr: matchedPjp.gross_amount_idr,
        expected_mdr_idr: mdrInfo.expectedMdrIdr,
        actual_mdr_idr: actualMdr,
        mdr_variance_idr: mdrVariance,
        bank_settled_idr: bankSettled,
        shortfall_idr: cashRefund,
        cash_refund_idr: cashRefund,
        status: "SUSPECT_CASH_REFUND",
        explanation: `Dana QRIS Rp ${bankSettled.toLocaleString("id-ID")} sudah cair ke bank, namun ${pos.cashier_name} mencatat refund tunai Rp ${cashRefund.toLocaleString("id-ID")} dari laci tanpa persetujuan supervisor.`,
        bi_rule_applied: mdrInfo.biRuleLabel,
      };
    }

    // Case 5: MDR overcharged above BI tariff (tolerance Rp 5 for rounding)
    if (mdrVariance > 5) {
      const shortfall = Math.max(0, expectedNet - bankSettled);
      countsByStatus.MDR_OVERCHARGE += 1;
      return {
        order_code: pos.order_code,
        occurred_at: pos.occurred_at,
        cashier_name: pos.cashier_name,
        pjp_provider: pos.pjp_provider,
        rrn: matchedPjp.rrn,
        pos_amount_idr: pos.amount_idr,
        pjp_gross_idr: matchedPjp.gross_amount_idr,
        expected_mdr_idr: mdrInfo.expectedMdrIdr,
        actual_mdr_idr: actualMdr,
        mdr_variance_idr: mdrVariance,
        bank_settled_idr: bankSettled,
        shortfall_idr: shortfall,
        cash_refund_idr: cashRefund,
        status: "MDR_OVERCHARGE",
        explanation: `Potongan MDR ${pos.pjp_provider} sebesar Rp ${actualMdr.toLocaleString("id-ID")} melebihi tarif resmi (${mdrInfo.biRuleLabel}: seharusnya Rp ${mdrInfo.expectedMdrIdr.toLocaleString("id-ID")}). Selisih lebih potong Rp ${mdrVariance.toLocaleString("id-ID")}.`,
        bi_rule_applied: mdrInfo.biRuleLabel,
      };
    }

    // Case 6: Clean 3-way match
    countsByStatus.MATCHED += 1;
    return {
      order_code: pos.order_code,
      occurred_at: pos.occurred_at,
      cashier_name: pos.cashier_name,
      pjp_provider: pos.pjp_provider,
      rrn: matchedPjp.rrn,
      pos_amount_idr: pos.amount_idr,
      pjp_gross_idr: matchedPjp.gross_amount_idr,
      expected_mdr_idr: mdrInfo.expectedMdrIdr,
      actual_mdr_idr: actualMdr,
      mdr_variance_idr: mdrVariance,
      bank_settled_idr: bankSettled,
      shortfall_idr: 0,
      cash_refund_idr: cashRefund,
      status: "MATCHED",
      explanation: `Cocok 3 arah (POS = ${pos.pjp_provider} RRN ${matchedPjp.rrn} = Mutasi Bank). Potongan MDR sesuai ${mdrInfo.biRuleLabel}.`,
      bi_rule_applied: mdrInfo.biRuleLabel,
    };
  });

  const totalPosIdr = items.reduce((s, r) => s + r.pos_amount_idr, 0);
  const totalExpectedNetIdr = items.reduce(
    (s, r) => s + (r.pos_amount_idr - r.expected_mdr_idr),
    0
  );
  const totalBankSettledIdr = items.reduce((s, r) => s + r.bank_settled_idr, 0);
  const totalShortfallIdr = items.reduce((s, r) => s + r.shortfall_idr, 0);
  const anomalyCount = items.filter((r) => r.status !== "MATCHED").length;

  const quishingDeskWarnings = Array.from(unmatchedByCashier.entries())
    .filter(([, count]) => count >= 2)
    .map(([cashierName, unmatchedCount]) => ({ cashierName, unmatchedCount }));

  return {
    items,
    totalPosIdr,
    totalExpectedNetIdr,
    totalBankSettledIdr,
    totalShortfallIdr,
    anomalyCount,
    countsByStatus,
    quishingDeskWarnings,
  };
}
