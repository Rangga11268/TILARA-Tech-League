import { NextRequest, NextResponse } from "next/server";
import { runShiftAuditAgent } from "@/lib/ai/geminiAgent";
import { getMerchantBySlug } from "@/lib/db/repository";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";
import { parseBankCsv, parsePjpCsv, parsePosCsv } from "@/lib/engine/csvParser";
import { getKedaiKopiDramagaSampleShift } from "@/lib/engine/sampleDataset";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      merchant?: string;
      useSample?: boolean;
      shiftLabel?: string;
      shiftDate?: string;
      posCsv?: string;
      pjpCsv?: string;
      bankCsv?: string;
    };

    const merchant = await getMerchantBySlug(body.merchant ?? "kedai-kopi-dramaga");
    const sample = getKedaiKopiDramagaSampleShift();

    const posOrders =
      body.useSample || !body.posCsv ? sample.posOrders : parsePosCsv(body.posCsv);
    const pjpSettlements =
      body.useSample || !body.pjpCsv ? sample.pjpSettlements : parsePjpCsv(body.pjpCsv);
    const bankMutations =
      body.useSample || !body.bankCsv ? sample.bankMutations : parseBankCsv(body.bankCsv);

    if (posOrders.length === 0) {
      return NextResponse.json(
        { error: "File POS CSV kosong atau format kolom tidak sesuai (wajib: order_code, amount_idr)." },
        { status: 400 }
      );
    }

    const agentResult = await runShiftAuditAgent({
      merchant,
      posOrders,
      pjpSettlements,
      bankMutations,
    });

    const supabase = getSupabaseServerClient();

    const { data: shift, error: shiftErr } = await supabase
      .from("shifts")
      .insert({
        merchant_id: merchant.id,
        shift_label: body.shiftLabel || `Audit Tutup Shift • ${merchant.name}`,
        shift_date: body.shiftDate || sample.shiftDate,
        status: "PENDING_APPROVAL",
        total_pos_idr: agentResult.summary.totalPosIdr,
        total_expected_net_idr: agentResult.summary.totalExpectedNetIdr,
        total_bank_settled_idr: agentResult.summary.totalBankSettledIdr,
        total_shortfall_idr: agentResult.summary.totalShortfallIdr,
        anomaly_count: agentResult.summary.anomalyCount,
        ai_executive_summary: agentResult.aiExecutiveSummary,
        agent_trace: agentResult.trace,
      })
      .select("*")
      .single();

    if (shiftErr || !shift) {
      throw new Error(`Failed to persist shift: ${shiftErr?.message}`);
    }

    // Persist 3 raw sources + deterministic reconciliation items + audit log in parallel
    await Promise.all([
      supabase.from("pos_orders").insert(
        posOrders.map((o) => ({
          merchant_id: merchant.id,
          shift_id: shift.id,
          order_code: o.order_code,
          occurred_at: o.occurred_at,
          cashier_name: o.cashier_name,
          pjp_provider: o.pjp_provider,
          amount_idr: o.amount_idr,
          cash_refund_idr: o.cash_refund_idr ?? 0,
          refund_approved_by: o.refund_approved_by ?? null,
        }))
      ),
      pjpSettlements.length > 0
        ? supabase.from("pjp_settlements").insert(
            pjpSettlements.map((p) => ({
              merchant_id: merchant.id,
              shift_id: shift.id,
              rrn: p.rrn,
              order_code: p.order_code ?? null,
              settled_at: p.settled_at,
              pjp_provider: p.pjp_provider,
              gross_amount_idr: p.gross_amount_idr,
              mdr_deducted_idr: p.mdr_deducted_idr,
              net_amount_idr: p.net_amount_idr,
            }))
          )
        : Promise.resolve(),
      bankMutations.length > 0
        ? supabase.from("bank_mutations").insert(
            bankMutations.map((b) => ({
              merchant_id: merchant.id,
              shift_id: shift.id,
              mutation_ref: b.mutation_ref,
              credited_at: b.credited_at,
              pjp_provider: b.pjp_provider,
              rrn: b.rrn ?? null,
              credited_amount_idr: b.credited_amount_idr,
              description: b.description,
            }))
          )
        : Promise.resolve(),
      supabase.from("reconciliation_items").insert(
        agentResult.summary.items.map((item) => ({
          merchant_id: merchant.id,
          shift_id: shift.id,
          ...item,
        }))
      ),
      supabase.from("audit_logs").insert({
        merchant_id: merchant.id,
        shift_id: shift.id,
        action: "SHIFT_AUDIT_STAGED",
        actor: "TILARA QRIS Agent",
        detail: `Audit 3 arah selesai (${posOrders.length} transaksi, ${agentResult.summary.anomalyCount} anomali, selisih Rp ${agentResult.summary.totalShortfallIdr.toLocaleString("id-ID")}). Menunggu persetujuan HITL pemilik usaha.`,
      }),
    ]);

    const { data: persistedItems } = await supabase
      .from("reconciliation_items")
      .select("*")
      .eq("shift_id", shift.id)
      .order("occurred_at", { ascending: true });

    return NextResponse.json({
      shift,
      items: persistedItems ?? [],
      merchant,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Shift audit failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
