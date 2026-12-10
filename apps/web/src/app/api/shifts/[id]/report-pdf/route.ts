import { NextRequest, NextResponse } from "next/server";
import { getShiftWithItems } from "@/lib/db/repository";
import { generateShiftReportPdf } from "@/lib/pdf/pdfGenerator";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const data = await getShiftWithItems(id);
    if (!data) {
      return NextResponse.json({ error: "Shift tidak ditemukan." }, { status: 404 });
    }

    const pdfBytes = await generateShiftReportPdf({
      merchant: data.merchant,
      shift: data.shift,
      items: data.items,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="TILARA-QRIS-Laporan-Shift-${data.shift.shift_date}.pdf"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate shift PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
