import type {
  BankMutationInput,
  PjpProvider,
  PjpSettlementInput,
  PosOrderInput,
} from "../../../../../packages/shared/src";

const VALID_PROVIDERS: PjpProvider[] = [
  "GoPay",
  "BCA",
  "DANA",
  "ShopeePay",
  "BRI",
  "OVO",
];

function normalizeProvider(raw: string): PjpProvider {
  const lower = raw.trim().toLowerCase();
  const found = VALID_PROVIDERS.find((p) => p.toLowerCase() === lower);
  if (found) return found;
  if (lower.includes("gopay")) return "GoPay";
  if (lower.includes("bca")) return "BCA";
  if (lower.includes("dana")) return "DANA";
  if (lower.includes("shopee")) return "ShopeePay";
  if (lower.includes("bri")) return "BRI";
  return "OVO";
}

function parseIntIdr(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d-]/g, "");
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : 0;
}

function splitCsvLines(csvText: string): Record<string, string>[] {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? "";
    });
    return row;
  });
}

export function parsePosCsv(csvText: string): PosOrderInput[] {
  return splitCsvLines(csvText)
    .map((r) => ({
      order_code: r.order_code || r.order_id || r.no_pesanan || "",
      occurred_at: r.occurred_at || r.timestamp || new Date().toISOString(),
      cashier_name: r.cashier_name || r.kasir || "Kasir 1",
      pjp_provider: normalizeProvider(r.pjp_provider || r.pjp || "GoPay"),
      amount_idr: parseIntIdr(r.amount_idr || r.nominal),
      cash_refund_idr: parseIntIdr(r.cash_refund_idr || r.refund_tunai),
      refund_approved_by: r.refund_approved_by || null,
    }))
    .filter((o) => o.order_code.length > 0 && o.amount_idr > 0);
}

export function parsePjpCsv(csvText: string): PjpSettlementInput[] {
  return splitCsvLines(csvText)
    .map((r) => {
      const gross = parseIntIdr(r.gross_amount_idr || r.gross || r.nominal);
      const mdr = parseIntIdr(r.mdr_deducted_idr || r.mdr);
      const net = parseIntIdr(r.net_amount_idr || r.net) || Math.max(0, gross - mdr);
      return {
        rrn: r.rrn || r.reference_no || "",
        order_code: r.order_code || r.order_id || null,
        settled_at: r.settled_at || r.timestamp || new Date().toISOString(),
        pjp_provider: normalizeProvider(r.pjp_provider || r.pjp || "GoPay"),
        gross_amount_idr: gross,
        mdr_deducted_idr: mdr,
        net_amount_idr: net,
      };
    })
    .filter((p) => p.rrn.length > 0 && p.gross_amount_idr > 0);
}

export function parseBankCsv(csvText: string): BankMutationInput[] {
  return splitCsvLines(csvText)
    .map((r) => ({
      mutation_ref: r.mutation_ref || r.ref || "",
      credited_at: r.credited_at || r.timestamp || new Date().toISOString(),
      pjp_provider: normalizeProvider(r.pjp_provider || r.pjp || "BCA"),
      rrn: r.rrn || null,
      credited_amount_idr: parseIntIdr(r.credited_amount_idr || r.kredit || r.nominal),
      description: r.description || r.keterangan || "QRIS Settlement",
    }))
    .filter((b) => b.mutation_ref.length > 0 && b.credited_amount_idr > 0);
}
