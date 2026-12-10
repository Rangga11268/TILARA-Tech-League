import { NextRequest, NextResponse } from "next/server";
import { getShiftWithItems } from "@/lib/db/repository";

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
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load shift";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
