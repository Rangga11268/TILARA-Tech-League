import { NextRequest, NextResponse } from "next/server";
import type { CashierVerdict } from "../../../../../../packages/shared/src";
import { extractReceiptFromImage } from "@/lib/ai/visionReceipt";
import {
  ensureSamplePjpLedgerForCashierCheck,
  getMerchantBySlug,
  listCashierChecks,
} from "@/lib/db/repository";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";
import { checkRateLimit } from "@/lib/security/rateLimit";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("merchant") ?? "kedai-kopi-dramaga";
    const merchant = await getMerchantBySlug(slug);
    await ensureSamplePjpLedgerForCashierCheck(merchant.id);
    const supabase = getSupabaseServerClient();
    const [checks, registeredRes, posCashiersRes] = await Promise.all([
      listCashierChecks(merchant.id),
      supabase
        .from("merchant_cashiers")
        .select("name")
        .eq("merchant_id", merchant.id)
        .eq("is_active", true)
        .order("created_at", { ascending: true }),
      supabase
        .from("pos_orders")
        .select("cashier_name")
        .eq("merchant_id", merchant.id)
        .limit(100),
    ]);

    const cashierSet = new Set<string>();
    for (const row of registeredRes.data ?? []) {
      if (row.name) cashierSet.add(String(row.name));
    }
    for (const row of posCashiersRes.data ?? []) {
      if (row.cashier_name) cashierSet.add(String(row.cashier_name));
    }
    for (const c of checks) {
      if (c.cashier_name) cashierSet.add(c.cashier_name);
    }

    return NextResponse.json({
      merchant,
      checks,
      cashiers: Array.from(cashierSet),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load cashier checks";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`cashier-check:${clientIp}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak permintaan. Coba lagi dalam ${rl.retryAfterSec} detik.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const contentType = req.headers.get("content-type") ?? "";
    let merchantSlug = "kedai-kopi-dramaga";
    let cashierName = "Dimas (Kasir 2)";
    let rrnInput: string | null = null;
    let amountInput: number | null = null;
    let pjpInput: string | null = null;
    let timeInput: string | null = null;
    let confidence = 0.98;
    let visualWarnings: string[] = [];

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      merchantSlug = String(form.get("merchant") ?? "kedai-kopi-dramaga");
      cashierName = String(form.get("cashierName") ?? "Dimas (Kasir 2)");
      const file = form.get("receipt");

      if (file instanceof File && file.size > 0) {
        const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
        const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
        if (file.size > MAX_IMAGE_BYTES) {
          return NextResponse.json(
            { error: "Ukuran foto struk maksimal 5 MB." },
            { status: 413 }
          );
        }
        if (file.type && !ALLOWED_MIME.has(file.type)) {
          return NextResponse.json(
            { error: "Format foto harus JPG, PNG, atau WEBP." },
            { status: 415 }
          );
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        const extracted = await extractReceiptFromImage({
          imageBase64: buffer.toString("base64"),
          mimeType: file.type || "image/jpeg",
        });
        rrnInput = extracted.rrn;
        amountInput = extracted.amount_idr;
        pjpInput = extracted.pjp;
        timeInput = extracted.time;
        confidence = extracted.confidence;
        visualWarnings = extracted.visual_warnings;
      } else {
        rrnInput = form.get("rrn") ? String(form.get("rrn")).trim() : null;
        amountInput = form.get("amountIdr") ? Number(form.get("amountIdr")) : null;
        pjpInput = form.get("pjp") ? String(form.get("pjp")) : null;
      }
    } else {
      const body = (await req.json()) as {
        merchant?: string;
        cashierName?: string;
        rrn?: string | null;
        amountIdr?: number | null;
        pjp?: string | null;
        time?: string | null;
        visualWarnings?: string[];
      };
      merchantSlug = body.merchant ?? "kedai-kopi-dramaga";
      cashierName = body.cashierName ?? "Dimas (Kasir 2)";
      rrnInput = body.rrn ? body.rrn.trim() : null;
      amountInput = typeof body.amountIdr === "number" ? Math.round(body.amountIdr) : null;
      pjpInput = body.pjp ?? null;
      timeInput = body.time ?? null;
      visualWarnings = Array.isArray(body.visualWarnings) ? body.visualWarnings : [];
    }

    const merchant = await getMerchantBySlug(merchantSlug);
    await ensureSamplePjpLedgerForCashierCheck(merchant.id);
    const supabase = getSupabaseServerClient();

    // Deterministic cross-check against real pjp_settlements in Supabase
    let matchedPjp: { gross_amount_idr: number; pjp_provider: string; rrn: string } | null = null;
    if (rrnInput) {
      const { data } = await supabase
        .from("pjp_settlements")
        .select("gross_amount_idr, pjp_provider, rrn")
        .eq("merchant_id", merchant.id)
        .ilike("rrn", rrnInput)
        .limit(1)
        .maybeSingle();
      if (data) {
        matchedPjp = {
          gross_amount_idr: Number(data.gross_amount_idr),
          pjp_provider: String(data.pjp_provider),
          rrn: String(data.rrn),
        };
      }
    }

    let verdict: CashierVerdict = "VALID_MATCHED";
    let explanation = "";

    if (!rrnInput && !amountInput) {
      verdict = "UNREADABLE_IMAGE";
      explanation =
        "Nomor referensi (RRN) dan nominal tidak terbaca dari bukti bayar. Minta pembeli memperlihatkan detail transaksi asli di aplikasi bank/e-wallet.";
    } else if (!matchedPjp) {
      verdict = "FAKE_RECEIPT_NO_RRN";
      explanation = `Kode RRN "${rrnInput ?? "TIDAK ADA"}" TIDAK ditemukan di catatan masuk PJP ${merchant.name}. TAHAN BARANG: indikasi kuat struk editan AI atau uang masuk ke rekening stiker palsu.`;
    } else if (amountInput !== null && matchedPjp.gross_amount_idr !== amountInput) {
      verdict = "AMOUNT_MISMATCH";
      explanation = `RRN ${matchedPjp.rrn} ditemukan di ${matchedPjp.pjp_provider}, tetapi nominal masuk asli hanya Rp ${matchedPjp.gross_amount_idr.toLocaleString("id-ID")} (berbeda dengan bukti Rp ${amountInput.toLocaleString("id-ID")}). TAHAN BARANG.`;
    } else {
      verdict = "VALID_MATCHED";
      explanation = `TERVERIFIKASI ASLI: Kode RRN ${matchedPjp.rrn} cocok di ledger ${matchedPjp.pjp_provider} sebesar Rp ${matchedPjp.gross_amount_idr.toLocaleString("id-ID")}. Aman untuk menyerahkan barang.`;
    }

    // Quishing Spike check: >= 3 consecutive unmatched checks at same cashier desk within 20 minutes
    const twentyMinAgo = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    const { data: recentDeskChecks } = await supabase
      .from("cashier_checks")
      .select("verdict")
      .eq("merchant_id", merchant.id)
      .eq("cashier_name", cashierName)
      .gte("created_at", twentyMinAgo)
      .order("created_at", { ascending: false })
      .limit(5);

    let consecutiveUnmatched = verdict === "VALID_MATCHED" ? 0 : 1;
    if (consecutiveUnmatched > 0) {
      for (const prev of recentDeskChecks ?? []) {
        if (prev.verdict !== "VALID_MATCHED") consecutiveUnmatched += 1;
        else break;
      }
    }
    const quishingAlert = consecutiveUnmatched >= 3;

    const { data: inserted, error: insErr } = await supabase
      .from("cashier_checks")
      .insert({
        merchant_id: merchant.id,
        cashier_name: cashierName,
        extracted_rrn: rrnInput,
        extracted_amount_idr: amountInput,
        extracted_pjp: pjpInput ?? matchedPjp?.pjp_provider ?? null,
        extracted_time: timeInput,
        verdict,
        confidence,
        visual_warnings: visualWarnings,
        matched_pjp_amount_idr: matchedPjp?.gross_amount_idr ?? null,
        quishing_alert: quishingAlert,
        consecutive_unmatched: consecutiveUnmatched,
        explanation,
      })
      .select("*")
      .single();

    if (insErr) throw new Error(insErr.message);

    await supabase.from("audit_logs").insert({
      merchant_id: merchant.id,
      shift_id: null,
      action: quishingAlert ? "QUISHING_SPIKE_ALERT" : `CASHIER_CHECK_${verdict}`,
      actor: cashierName,
      detail: quishingAlert
        ? `PERINGATAN QUISHING: ${consecutiveUnmatched} bukti bayar beruntun di ${cashierName} tidak masuk PJP dalam 20 menit. Segera cek fisik stiker QRIS meja!`
        : explanation,
    });

    return NextResponse.json({ check: inserted });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Cashier check failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
