import { NextRequest, NextResponse } from "next/server";
import {
  getMerchantBySlug,
  listAuditLogs,
  listCashierChecks,
  listDisputes,
  listMerchants,
  listShifts,
} from "@/lib/db/repository";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("merchant") ?? "kedai-kopi-dramaga";
    const [merchants, merchant] = await Promise.all([
      listMerchants(),
      getMerchantBySlug(slug),
    ]);

    const [shifts, disputes, logs, cashierChecks] = await Promise.all([
      listShifts(merchant.id),
      listDisputes(merchant.id),
      listAuditLogs(merchant.id),
      listCashierChecks(merchant.id),
    ]);

    const latestShift = shifts[0] ?? null;

    // Provider breakdown from latest shift items (or empty if no shifts yet)
    let pjpBreakdown: Array<{
      provider: string;
      pos_idr: number;
      bank_idr: number;
      anomalies: number;
    }> = [];

    if (latestShift) {
      const supabase = getSupabaseServerClient();
      const { data: items } = await supabase
        .from("reconciliation_items")
        .select("pjp_provider, pos_amount_idr, bank_settled_idr, status")
        .eq("shift_id", latestShift.id);

      const map = new Map<string, { pos_idr: number; bank_idr: number; anomalies: number }>();
      for (const row of items ?? []) {
        const cur = map.get(row.pjp_provider) ?? { pos_idr: 0, bank_idr: 0, anomalies: 0 };
        cur.pos_idr += Number(row.pos_amount_idr ?? 0);
        cur.bank_idr += Number(row.bank_settled_idr ?? 0);
        if (row.status !== "MATCHED") cur.anomalies += 1;
        map.set(row.pjp_provider, cur);
      }
      pjpBreakdown = Array.from(map.entries()).map(([provider, v]) => ({
        provider,
        ...v,
      }));
    }

    const activeQuishingAlert = cashierChecks.find((c) => c.quishing_alert) ?? null;

    return NextResponse.json({
      merchants,
      merchant,
      latestShift,
      shifts,
      disputes,
      logs,
      cashierChecks,
      pjpBreakdown,
      activeQuishingAlert,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown dashboard error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
