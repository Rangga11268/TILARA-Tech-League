import { NextRequest, NextResponse } from "next/server";
import { getMerchantBySlug, listDisputes } from "@/lib/db/repository";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("merchant") ?? "kedai-kopi-dramaga";
    const merchant = await getMerchantBySlug(slug);
    const disputes = await listDisputes(merchant.id);
    return NextResponse.json({ merchant, disputes });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load disputes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
