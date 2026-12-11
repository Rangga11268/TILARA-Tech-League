import { GoogleGenAI } from "@google/genai";
import type {
  AgentTraceStep,
  BankMutationInput,
  MerchantProfile,
  PjpSettlementInput,
  PosOrderInput,
} from "../../../../../packages/shared/src";
import {
  runThreeWayReconciliation,
  type ReconciliationSummary,
} from "../engine/reconcile3Way";

export interface AgentAuditExecutionResult {
  summary: ReconciliationSummary;
  trace: AgentTraceStep[];
  aiExecutiveSummary: string;
}

export async function runShiftAuditAgent(params: {
  merchant: MerchantProfile;
  posOrders: PosOrderInput[];
  pjpSettlements: PjpSettlementInput[];
  bankMutations: BankMutationInput[];
}): Promise<AgentAuditExecutionResult> {
  const { merchant, posOrders, pjpSettlements, bankMutations } = params;
  const trace: AgentTraceStep[] = [];

  // Tool 1: 3-Way Deterministic Reconciliation (POS <-> Multi-PJP <-> Bank)
  const t1Start = Date.now();
  const summary = runThreeWayReconciliation({
    tier: merchant.tier,
    posOrders,
    pjpSettlements,
    bankMutations,
  });
  trace.push({
    step: 1,
    tool: "reconcile_3way_qris",
    status: summary.anomalyCount > 0 ? "flagged" : "completed",
    duration_ms: Math.max(8, Date.now() - t1Start),
    summary: `Mencocokkan ${posOrders.length} order POS, ${pjpSettlements.length} settlement PJP, & ${bankMutations.length} mutasi bank. Hasil: ${summary.countsByStatus.MATCHED} cocok penuh, ${summary.anomalyCount} anomali.`,
    metrics: {
      pos_orders: posOrders.length,
      pjp_rows: pjpSettlements.length,
      bank_rows: bankMutations.length,
      matched: summary.countsByStatus.MATCHED,
    },
  });

  // Tool 2: BI Tiered MDR Oct 2026 Audit
  const t2Start = Date.now();
  const mdrOvercharges = summary.items.filter((i) => i.status === "MDR_OVERCHARGE");
  const totalMdrOvercharge = mdrOvercharges.reduce((s, i) => s + i.mdr_variance_idr, 0);
  const tierLabel =
    merchant.tier === "UMI"
      ? "Usaha Mikro (UMi)"
      : merchant.tier === "UKM_REGULER"
      ? "UKM Reguler"
      : merchant.tier === "PENDIDIKAN"
      ? "Pendidikan"
      : "SPBU";
  trace.push({
    step: 2,
    tool: "audit_tiered_mdr_oct2026",
    status: mdrOvercharges.length > 0 ? "flagged" : "completed",
    duration_ms: Math.max(4, Date.now() - t2Start),
    summary:
      mdrOvercharges.length > 0
        ? `Audit kategori ${tierLabel}: ditemukan ${mdrOvercharges.length} transaksi salah potong MDR (kelebihan potong Rp ${totalMdrOvercharge.toLocaleString("id-ID")}).`
        : `Audit kategori ${tierLabel}: seluruh potongan MDR sesuai aturan resmi Bank Indonesia.`,
    metrics: {
      merchant_tier: merchant.tier,
      overcharge_cases: mdrOvercharges.length,
      overcharge_idr: totalMdrOvercharge,
    },
  });

  // Tool 3: Fraud, Quishing & Cash Refund Anomaly Detection
  const t3Start = Date.now();
  const fraudCount =
    summary.countsByStatus.FAKE_RECEIPT_NO_PJP +
    summary.countsByStatus.SUSPECT_CASH_REFUND;
  trace.push({
    step: 3,
    tool: "detect_qris_anomalies",
    status: fraudCount > 0 || summary.quishingDeskWarnings.length > 0 ? "flagged" : "completed",
    duration_ms: Math.max(5, Date.now() - t3Start),
    summary:
      fraudCount > 0
        ? `Terdeteksi ${summary.countsByStatus.FAKE_RECEIPT_NO_PJP} indikasi struk palsu tanpa RRN, ${summary.countsByStatus.UNSETTLED_T2} dana nyangkut T+2, & ${summary.countsByStatus.SUSPECT_CASH_REFUND} refund tunai tanpa otorisasi.`
        : "Tidak ditemukan indikasi struk palsu, quishing, atau refund tunai mencurigakan.",
    metrics: {
      fake_receipts: summary.countsByStatus.FAKE_RECEIPT_NO_PJP,
      unsettled_t2: summary.countsByStatus.UNSETTLED_T2,
      suspect_refunds: summary.countsByStatus.SUSPECT_CASH_REFUND,
    },
  });

  // Tool 4: Gemini Reasoning Executive Brief & HITL Staging
  const t4Start = Date.now();
  const aiExecutiveSummary = await generateExecutiveRecommendation(merchant, summary);
  trace.push({
    step: 4,
    tool: "stage_closing_and_dispute_plan",
    status: "awaiting_hitl",
    duration_ms: Math.max(12, Date.now() - t4Start),
    summary:
      "Rencana tutup shift dan draf paket sengketa disimpan berstatus Menunggu Persetujuan. Menunggu konfirmasi pemilik usaha sebelum mengunci buku besar.",
    metrics: {
      total_shortfall_idr: summary.totalShortfallIdr,
      requires_approval: true,
    },
  });

  return { summary, trace, aiExecutiveSummary };
}

async function generateExecutiveRecommendation(
  merchant: MerchantProfile,
  summary: ReconciliationSummary
): Promise<string> {
  const fallback =
    summary.anomalyCount === 0
      ? `Seluruh ${summary.items.length} transaksi QRIS ${merchant.name} cocok 3 arah dengan total cair Rp ${summary.totalBankSettledIdr.toLocaleString("id-ID")}. Shift aman untuk dikunci.`
      : `Ditemukan ${summary.anomalyCount} anomali dengan total selisih/dana tertahan Rp ${summary.totalShortfallIdr.toLocaleString("id-ID")} pada ${merchant.name}. Prioritaskan pembuatan Surat Komplain RRN untuk dana nyangkut T+2 (${summary.countsByStatus.UNSETTLED_T2} kasus) dan koreksi MDR BI (${summary.countsByStatus.MDR_OVERCHARGE} kasus), serta verifikasi CCTV untuk insiden kasir sebelum mengunci shift.`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fallback;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const findingsBrief = summary.items
      .filter((i) => i.status !== "MATCHED")
      .map(
        (i) =>
          `- ${i.order_code} (${i.pjp_provider}, Rp ${i.pos_amount_idr}, status=${i.status}, shortfall=Rp ${i.shortfall_idr}): ${i.explanation}`
      )
      .join("\n");

    const prompt = [
      `Kamu adalah asisten auditor keuangan UMKM TILARA QRIS untuk merchant "${merchant.name}" (kategori ${merchant.tier}).`,
      `Tuliskan ringkasan eksekutif singkat maksimal 3 kalimat dalam Bahasa Indonesia yang sangat jelas bagi pemilik UMKM non-tech (tanpa jargon teknis seperti webhook/SQL).`,
      `Angka deterministik terverifikasi (JANGAN ubah angka):`,
      `- Total POS: Rp ${summary.totalPosIdr.toLocaleString("id-ID")}`,
      `- Dana cair di bank: Rp ${summary.totalBankSettledIdr.toLocaleString("id-ID")}`,
      `- Total selisih/dana tertahan: Rp ${summary.totalShortfallIdr.toLocaleString("id-ID")}`,
      `- Jumlah anomali: ${summary.anomalyCount}`,
      `Detail anomali:\n${findingsBrief || "Tidak ada anomali."}`,
    ].join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const text = response.text?.trim();
    return text && text.length > 20 ? text : fallback;
  } catch {
    return fallback;
  }
}
