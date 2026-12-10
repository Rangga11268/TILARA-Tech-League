import { NextRequest, NextResponse } from "next/server";
import type { DisputeRecord } from "../../../../../../../../packages/shared/src";
import { getShiftWithItems } from "@/lib/db/repository";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      approvedBy?: string;
      selectedItemIds?: string[];
    };

    const existing = await getShiftWithItems(id);
    if (!existing) {
      return NextResponse.json({ error: "Shift tidak ditemukan." }, { status: 404 });
    }

    const approver = body.approvedBy?.trim() || "Pemilik Usaha";
    const selectedSet = new Set(
      Array.isArray(body.selectedItemIds)
        ? body.selectedItemIds
        : existing.items.filter((i) => i.status !== "MATCHED").map((i) => i.id)
    );

    const supabase = getSupabaseServerClient();
    const nowIso = new Date().toISOString();

    const updatedTrace = [
      ...(existing.shift.agent_trace ?? []),
      {
        step: 5,
        tool: "commit_shift_closing_and_disputes",
        status: "completed" as const,
        duration_ms: 14,
        summary: `Disetujui oleh ${approver}. Buku besar shift dikunci & ${selectedSet.size} berkas tindak lanjut/sengketa dibuat.`,
      },
    ];

    const { data: updatedShift, error: updErr } = await supabase
      .from("shifts")
      .update({
        status: "APPROVED",
        approved_at: nowIso,
        approved_by: approver,
        agent_trace: updatedTrace,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updErr) throw new Error(updErr.message);

    // Create dispute packets for each owner-selected anomaly
    const disputesToInsert: Array<Omit<DisputeRecord, "id" | "created_at">> = [];
    for (const item of existing.items) {
      if (item.status === "MATCHED" || !selectedSet.has(item.id)) continue;

      let disputeType: DisputeRecord["dispute_type"] = "UNSETTLED_T2";
      let claimAmount = item.shortfall_idr;

      if (item.status === "MDR_OVERCHARGE") {
        disputeType = "MDR_OVERCHARGE";
        claimAmount = item.mdr_variance_idr;
      } else if (item.status === "FAKE_RECEIPT_NO_PJP") {
        disputeType = "FAKE_RECEIPT_INCIDENT";
      } else if (item.status === "SUSPECT_CASH_REFUND") {
        disputeType = "CASH_REFUND_HOLD";
        claimAmount = item.cash_refund_idr;
      }

      disputesToInsert.push({
        merchant_id: existing.merchant.id,
        shift_id: id,
        order_code: item.order_code,
        rrn: item.rrn,
        pjp_provider: item.pjp_provider,
        dispute_type: disputeType,
        claim_amount_idr: claimAmount,
        status: "READY_TO_SEND",
        summary: item.explanation,
        bi_reference: item.bi_rule_applied,
      });
    }

    let createdDisputes: DisputeRecord[] = [];
    if (disputesToInsert.length > 0) {
      const { data: dData, error: dErr } = await supabase
        .from("disputes")
        .insert(disputesToInsert)
        .select("*");
      if (dErr) throw new Error(dErr.message);
      createdDisputes = (dData ?? []) as DisputeRecord[];
    }

    await supabase.from("audit_logs").insert({
      merchant_id: existing.merchant.id,
      shift_id: id,
      action: "HITL_APPROVED_AND_COMMITTED",
      actor: approver,
      detail: `Tutup buku shift disetujui (${createdDisputes.length} berkas sengketa/tindak lanjut PDF siap diunduh).`,
    });

    return NextResponse.json({
      shift: updatedShift,
      disputes: createdDisputes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to approve shift";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
