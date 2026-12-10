import { NextRequest, NextResponse } from "next/server";
import type { DisputeRecord, MerchantProfile } from "../../../../../../../../packages/shared/src";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";
import { generateDisputePacketPdf } from "@/lib/pdf/pdfGenerator";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = getSupabaseServerClient();

    const { data: dispute, error } = await supabase
      .from("disputes")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!dispute) {
      return NextResponse.json({ error: "Berkas sengketa tidak ditemukan." }, { status: 404 });
    }

    const { data: merchant, error: mErr } = await supabase
      .from("merchants")
      .select("*")
      .eq("id", dispute.merchant_id)
      .single();

    if (mErr || !merchant) {
      return NextResponse.json({ error: "Merchant tidak ditemukan." }, { status: 404 });
    }

    const pdfBytes = await generateDisputePacketPdf({
      merchant: merchant as MerchantProfile,
      dispute: dispute as DisputeRecord,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="TILARA-QRIS-Surat-Sengketa-${dispute.order_code}.pdf"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate dispute PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
