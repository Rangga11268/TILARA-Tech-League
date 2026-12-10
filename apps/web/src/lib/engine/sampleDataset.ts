import type {
  BankMutationInput,
  PjpSettlementInput,
  PosOrderInput,
} from "../../../../../packages/shared/src";

export interface SampleShiftDataset {
  shiftLabel: string;
  shiftDate: string;
  posOrders: PosOrderInput[];
  pjpSettlements: PjpSettlementInput[];
  bankMutations: BankMutationInput[];
}

export function getKedaiKopiDramagaSampleShift(): SampleShiftDataset {
  return {
    shiftLabel: "Shift Siang–Malam • Kedai Kopi Dramaga",
    shiftDate: "2026-12-10",
    posOrders: [
      {
        order_code: "ORD-8821",
        occurred_at: "2026-12-10T04:14:00Z",
        cashier_name: "Rina (Kasir 1)",
        pjp_provider: "GoPay",
        amount_idr: 92000,
      },
      {
        order_code: "ORD-8822",
        occurred_at: "2026-12-10T05:08:00Z",
        cashier_name: "Rina (Kasir 1)",
        pjp_provider: "BCA",
        amount_idr: 340000,
      },
      {
        order_code: "ORD-8824",
        occurred_at: "2026-12-10T06:42:00Z",
        cashier_name: "Dimas (Kasir 2)",
        pjp_provider: "DANA",
        amount_idr: 125000,
      },
      {
        order_code: "ORD-8825",
        occurred_at: "2026-12-10T07:05:00Z",
        cashier_name: "Rina (Kasir 1)",
        pjp_provider: "GoPay",
        amount_idr: 65000,
      },
      {
        order_code: "ORD-8826",
        occurred_at: "2026-12-10T08:19:00Z",
        cashier_name: "Dimas (Kasir 2)",
        pjp_provider: "ShopeePay",
        amount_idr: 210000,
        cash_refund_idr: 210000,
        refund_approved_by: null,
      },
      {
        order_code: "ORD-8827",
        occurred_at: "2026-12-10T09:11:00Z",
        cashier_name: "Rina (Kasir 1)",
        pjp_provider: "BCA",
        amount_idr: 180000,
      },
      {
        order_code: "ORD-8828",
        occurred_at: "2026-12-10T10:02:00Z",
        cashier_name: "Sari (Kasir 3)",
        pjp_provider: "DANA",
        amount_idr: 78000,
      },
      {
        order_code: "ORD-8829",
        occurred_at: "2026-12-10T10:35:00Z",
        cashier_name: "Sari (Kasir 3)",
        pjp_provider: "GoPay",
        amount_idr: 245000,
      },
    ],
    pjpSettlements: [
      {
        // MDR OVERCHARGE: <= Rp 100.000 should be 0% eff. 1 Oct 2026, wrongly deducted 0.7% (Rp 644)
        rrn: "RRN261210882101",
        order_code: "ORD-8821",
        settled_at: "2026-12-10T04:14:15Z",
        pjp_provider: "GoPay",
        gross_amount_idr: 92000,
        mdr_deducted_idr: 644,
        net_amount_idr: 91356,
      },
      {
        // UNSETTLED_T2: Present in PJP BCA, missing in bankMutations!
        rrn: "RRN261210882209",
        order_code: "ORD-8822",
        settled_at: "2026-12-10T05:08:12Z",
        pjp_provider: "BCA",
        gross_amount_idr: 340000,
        mdr_deducted_idr: 2380,
        net_amount_idr: 337620,
      },
      // ORD-8824 intentionally missing -> FAKE_RECEIPT_NO_PJP
      {
        rrn: "RRN261210882512",
        order_code: "ORD-8825",
        settled_at: "2026-12-10T07:05:09Z",
        pjp_provider: "GoPay",
        gross_amount_idr: 65000,
        mdr_deducted_idr: 0,
        net_amount_idr: 65000,
      },
      {
        rrn: "RRN261210882677",
        order_code: "ORD-8826",
        settled_at: "2026-12-10T08:19:18Z",
        pjp_provider: "ShopeePay",
        gross_amount_idr: 210000,
        mdr_deducted_idr: 1470,
        net_amount_idr: 208530,
      },
      {
        rrn: "RRN261210882790",
        order_code: "ORD-8827",
        settled_at: "2026-12-10T09:11:10Z",
        pjp_provider: "BCA",
        gross_amount_idr: 180000,
        mdr_deducted_idr: 1260,
        net_amount_idr: 178740,
      },
      {
        rrn: "RRN261210882844",
        order_code: "ORD-8828",
        settled_at: "2026-12-10T10:02:11Z",
        pjp_provider: "DANA",
        gross_amount_idr: 78000,
        mdr_deducted_idr: 0,
        net_amount_idr: 78000,
      },
      {
        rrn: "RRN261210882903",
        order_code: "ORD-8829",
        settled_at: "2026-12-10T10:35:08Z",
        pjp_provider: "GoPay",
        gross_amount_idr: 245000,
        mdr_deducted_idr: 1715,
        net_amount_idr: 243285,
      },
    ],
    bankMutations: [
      {
        mutation_ref: "BCA-CR-101",
        credited_at: "2026-12-10T11:30:00Z",
        pjp_provider: "GoPay",
        rrn: "RRN261210882101",
        credited_amount_idr: 91356,
        description: "QRIS SETTLEMENT GOPAY RRN261210882101",
      },
      // RRN261210882209 intentionally missing -> UNSETTLED_T2
      {
        mutation_ref: "BCA-CR-102",
        credited_at: "2026-12-10T11:30:00Z",
        pjp_provider: "GoPay",
        rrn: "RRN261210882512",
        credited_amount_idr: 65000,
        description: "QRIS SETTLEMENT GOPAY RRN261210882512",
      },
      {
        mutation_ref: "BCA-CR-103",
        credited_at: "2026-12-10T11:35:00Z",
        pjp_provider: "ShopeePay",
        rrn: "RRN261210882677",
        credited_amount_idr: 208530,
        description: "QRIS SETTLEMENT SHOPEEPAY RRN261210882677",
      },
      {
        mutation_ref: "BCA-CR-104",
        credited_at: "2026-12-10T11:40:00Z",
        pjp_provider: "BCA",
        rrn: "RRN261210882790",
        credited_amount_idr: 178740,
        description: "QRIS SETTLEMENT BCA RRN261210882790",
      },
      {
        mutation_ref: "BCA-CR-105",
        credited_at: "2026-12-10T11:42:00Z",
        pjp_provider: "DANA",
        rrn: "RRN261210882844",
        credited_amount_idr: 78000,
        description: "QRIS SETTLEMENT DANA RRN261210882844",
      },
      {
        mutation_ref: "BCA-CR-106",
        credited_at: "2026-12-10T11:45:00Z",
        pjp_provider: "GoPay",
        rrn: "RRN261210882903",
        credited_amount_idr: 243285,
        description: "QRIS SETTLEMENT GOPAY RRN261210882903",
      },
    ],
  };
}

export function getSampleCsvTemplate(type: "pos" | "pjp" | "bank"): string {
  const sample = getKedaiKopiDramagaSampleShift();
  if (type === "pos") {
    const header = "order_code,occurred_at,cashier_name,pjp_provider,amount_idr,cash_refund_idr";
    const rows = sample.posOrders.map(
      (o) =>
        `${o.order_code},${o.occurred_at},${o.cashier_name},${o.pjp_provider},${o.amount_idr},${o.cash_refund_idr ?? 0}`
    );
    return [header, ...rows].join("\n");
  }
  if (type === "pjp") {
    const header = "rrn,order_code,settled_at,pjp_provider,gross_amount_idr,mdr_deducted_idr,net_amount_idr";
    const rows = sample.pjpSettlements.map(
      (p) =>
        `${p.rrn},${p.order_code ?? ""},${p.settled_at},${p.pjp_provider},${p.gross_amount_idr},${p.mdr_deducted_idr},${p.net_amount_idr}`
    );
    return [header, ...rows].join("\n");
  }
  const header = "mutation_ref,credited_at,pjp_provider,rrn,credited_amount_idr,description";
  const rows = sample.bankMutations.map(
    (b) =>
      `${b.mutation_ref},${b.credited_at},${b.pjp_provider},${b.rrn ?? ""},${b.credited_amount_idr},${b.description}`
  );
  return [header, ...rows].join("\n");
}
