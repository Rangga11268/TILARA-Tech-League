import { NextRequest, NextResponse } from "next/server";
import { getSampleCsvTemplate } from "@/lib/engine/sampleDataset";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const { type } = await context.params;
  if (type !== "pos" && type !== "pjp" && type !== "bank") {
    return NextResponse.json({ error: "Template harus pos, pjp, atau bank." }, { status: 400 });
  }

  const csv = getSampleCsvTemplate(type);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tilara-sample-${type}.csv"`,
    },
  });
}
