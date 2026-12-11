import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";

interface PjpWebhookPayload {
  merchantSlug?: string;
  rrn?: string;
  pjpProvider?: string;
  grossAmountIdr?: number;
  mdrDeductedIdr?: number;
  orderCode?: string | null;
  settledAt?: string;
}

function verifySecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-tilara-api-key")?.trim() ?? "";
    if (!apiKey) {
      return NextResponse.json(
        { error: "Header x-tilara-api-key wajib disertakan." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as PjpWebhookPayload;
    const rrn = body.rrn?.trim();
    const gross = Number(body.grossAmountIdr);

    if (!rrn || rrn.length > 64 || !Number.isFinite(gross) || gross <= 0 || gross > 1_000_000_000) {
      return NextResponse.json(
        { error: "Payload wajib memiliki rrn (1-64 karakter) dan grossAmountIdr (1..1.000.000.000)." },
        { status: 400 }
      );
    }

    const slug = body.merchantSlug?.trim() || "kedai-kopi-dramaga";
    const supabase = getSupabaseServerClient();
    const { data: merchant } = await supabase
      .from("merchants")
      .select("id, name, webhook_secret")
      .eq("slug", slug)
      .maybeSingle();

    if (!merchant || !verifySecret(apiKey, String(merchant.webhook_secret ?? ""))) {
      return NextResponse.json(
        { error: "API key webhook tidak valid untuk toko ini." },
        { status: 401 }
      );
    }

    const provider = (body.pjpProvider ?? "GOPAY").trim().toUpperCase().slice(0, 32);
    const mdr = Number.isFinite(Number(body.mdrDeductedIdr))
      ? Math.max(0, Math.round(Number(body.mdrDeductedIdr)))
      : 0;
    const grossRounded = Math.round(gross);
    const netAmount = Math.max(0, grossRounded - mdr);
    const settledAt = body.settledAt ?? new Date().toISOString();

    const { data, error } = await supabase
      .from("pjp_settlements")
      .insert({
        merchant_id: merchant.id,
        shift_id: null,
        rrn,
        order_code: body.orderCode ?? null,
        settled_at: settledAt,
        pjp_provider: provider,
        gross_amount_idr: grossRounded,
        mdr_deducted_idr: mdr,
        net_amount_idr: netAmount,
      })
      .select("id, rrn, pjp_provider, gross_amount_idr, net_amount_idr, settled_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await supabase.from("audit_logs").insert({
      merchant_id: merchant.id,
      shift_id: null,
      actor: "WEBHOOK_PJP",
      action: "PJP_SETTLEMENT_INGESTED",
      detail: `Webhook ${provider} RRN ${rrn} (Rp ${grossRounded.toLocaleString("id-ID")}) masuk ke ledger PJP.`,
    });

    return NextResponse.json({
      ok: true,
      merchant: merchant.name,
      ingested: data,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memproses webhook PJP";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
