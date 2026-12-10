import type {
  AuditLogRecord,
  CashierCheckRecord,
  DisputeRecord,
  MerchantProfile,
  ReconciliationItem,
  ShiftSummary,
} from "../../../../../packages/shared/src";
import { getSupabaseServerClient } from "./supabaseClient";
import { getKedaiKopiDramagaSampleShift } from "../engine/sampleDataset";

export async function listMerchants(): Promise<MerchantProfile[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("merchants")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Failed to list merchants: ${error.message}`);
  return (data ?? []) as MerchantProfile[];
}

export async function getMerchantBySlug(slug = "kedai-kopi-dramaga"): Promise<MerchantProfile> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("merchants")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch merchant: ${error.message}`);
  if (data) return data as MerchantProfile;

  const all = await listMerchants();
  if (all.length === 0) {
    throw new Error("No merchants found in Supabase. Please run initial seed.");
  }
  return all[0];
}

export async function ensureSamplePjpLedgerForCashierCheck(merchantId: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { count } = await supabase
    .from("pjp_settlements")
    .select("id", { count: "exact", head: true })
    .eq("merchant_id", merchantId);

  if ((count ?? 0) > 0) return;

  const sample = getKedaiKopiDramagaSampleShift();
  await supabase.from("pjp_settlements").insert(
    sample.pjpSettlements.map((p) => ({
      merchant_id: merchantId,
      shift_id: null,
      rrn: p.rrn,
      order_code: p.order_code ?? null,
      settled_at: p.settled_at,
      pjp_provider: p.pjp_provider,
      gross_amount_idr: p.gross_amount_idr,
      mdr_deducted_idr: p.mdr_deducted_idr,
      net_amount_idr: p.net_amount_idr,
    }))
  );
}

export async function listShifts(merchantId: string): Promise<ShiftSummary[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("shifts")
    .select("*")
    .eq("merchant_id", merchantId)
    .order("created_at", { ascending: false })
    .limit(25);
  if (error) throw new Error(`Failed to list shifts: ${error.message}`);
  return (data ?? []) as ShiftSummary[];
}

export async function getShiftWithItems(shiftId: string): Promise<{
  shift: ShiftSummary;
  items: ReconciliationItem[];
  merchant: MerchantProfile;
  logs: AuditLogRecord[];
} | null> {
  const supabase = getSupabaseServerClient();
  const { data: shift, error } = await supabase
    .from("shifts")
    .select("*")
    .eq("id", shiftId)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch shift: ${error.message}`);
  if (!shift) return null;

  const [itemsRes, merchantRes, logsRes] = await Promise.all([
    supabase
      .from("reconciliation_items")
      .select("*")
      .eq("shift_id", shiftId)
      .order("occurred_at", { ascending: true }),
    supabase.from("merchants").select("*").eq("id", shift.merchant_id).single(),
    supabase
      .from("audit_logs")
      .select("*")
      .eq("shift_id", shiftId)
      .order("created_at", { ascending: false }),
  ]);

  if (itemsRes.error) throw new Error(itemsRes.error.message);
  if (merchantRes.error) throw new Error(merchantRes.error.message);

  return {
    shift: shift as ShiftSummary,
    items: (itemsRes.data ?? []) as ReconciliationItem[],
    merchant: merchantRes.data as MerchantProfile,
    logs: (logsRes.data ?? []) as AuditLogRecord[],
  };
}

export async function listDisputes(merchantId: string): Promise<DisputeRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("disputes")
    .select("*")
    .eq("merchant_id", merchantId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []) as DisputeRecord[];
}

export async function listAuditLogs(merchantId: string): Promise<AuditLogRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .eq("merchant_id", merchantId)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) throw new Error(error.message);
  return (data ?? []) as AuditLogRecord[];
}

export async function listCashierChecks(merchantId: string): Promise<CashierCheckRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("cashier_checks")
    .select("*")
    .eq("merchant_id", merchantId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message);
  return (data ?? []) as CashierCheckRecord[];
}
