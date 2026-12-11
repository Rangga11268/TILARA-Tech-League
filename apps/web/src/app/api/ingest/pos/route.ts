import { NextRequest, NextResponse } from "next/server";
import { getMerchantBySlug } from "@/lib/db/repository";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";

interface PosWebhookPayload {
  merchantSlug?: string;
  orderCode?: string;
  amountIdr?: number;
  cashierName?: string;
  pjpProvider?: string;
  occurredAt?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PosWebhookPayload;
    const orderCode = body.orderCode?.trim();
    const amountIdr = Number(body.amountIdr);

    if (!orderCode || orderCode.length > 64 || !Number.isFinite(amountIdr) || amountIdr <= 0 || amountIdr > 1_000_000_000) {
      return NextResponse.json(
        { error: "Payload wajib memiliki orderCode (1-64 karakter) dan amountIdr (1..1.000.000.000)." },
        { status: 400 }
      );
    }

    const cashierName = (body.cashierName?.trim() || "Kasir POS Webhook").slice(0, 64);
    const pjpProvider = (body.pjpProvider ?? "GOPAY").trim().toUpperCase().slice(0, 32);
    const occurredAt = body.occurredAt ?? new Date().toISOString();
    const amountRounded = Math.round(amountIdr);

    const merchant = await getMerchantBySlug(body.merchantSlug ?? "kedai-kopi-dramaga");
    const supabase = getSupabaseServerClient();

    const { data, error } = await supabase
      .from("pos_orders")
      .insert({
        merchant_id: merchant.id,
        shift_id: null,
        order_code: orderCode,
        occurred_at: occurredAt,
        cashier_name: cashierName,
        pjp_provider: pjpProvider,
        amount_idr: amountRounded,
        cash_refund_idr: 0,
        refund_approved_by: null,
      })
      .select("id, order_code, cashier_name, pjp_provider, amount_idr, occurred_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await supabase.from("audit_logs").insert({
      merchant_id: merchant.id,
      shift_id: null,
      actor: "WEBHOOK_POS",
      action: "POS_ORDER_INGESTED",
      detail: `Order POS ${orderCode} (${pjpProvider}, Rp ${amountRounded.toLocaleString("id-ID")}) diterima via webhook.`,
    });

    return NextResponse.json({
      ok: true,
      merchant: merchant.name,
      ingested: data,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memproses webhook POS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
