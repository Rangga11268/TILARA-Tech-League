import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/serverAuth";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";

function toSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || `toko-${Date.now().toString().slice(-5)}`;
}

const MERCHANT_SELECT =
  "id, slug, name, city, tier, nmid, bank_name, bank_account_masked, shift_cutoff, owner_whatsapp, webhook_secret, is_demo, owner_user_id, created_at";

export async function GET() {
  try {
    const { user, isDemo } = await getAuthContext();
    if (!user && !isDemo) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("merchants")
      .select(MERCHANT_SELECT)
      .order("created_at", { ascending: true });

    if (user) {
      query = query.eq("owner_user_id", user.id);
    } else {
      query = query.eq("is_demo", true);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ merchants: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat daftar toko";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user } = await getAuthContext();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan masuk dengan akun Anda untuk mendaftarkan toko baru." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      city?: string;
      tier?: "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";
      bankName?: string;
      bankAccountMasked?: string;
      nmid?: string;
    };

    const name = body.name?.trim();
    if (!name || name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Nama toko wajib diisi (2-80 karakter)." },
        { status: 400 }
      );
    }

    const tier =
      body.tier === "UMI" ||
      body.tier === "UKM_REGULER" ||
      body.tier === "PENDIDIKAN" ||
      body.tier === "SPBU"
        ? body.tier
        : "UKM_REGULER";

    const supabase = getSupabaseServerClient();
    let slug = toSlug(name);

    const { data: existing } = await supabase
      .from("merchants")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const nmid =
      body.nmid?.trim() ||
      `ID1026${Math.floor(100000000 + Math.random() * 900000000)}`;

    const { data, error } = await supabase
      .from("merchants")
      .insert({
        slug,
        name,
        city: (body.city?.trim() || "Indonesia").slice(0, 60),
        tier,
        nmid: nmid.slice(0, 32),
        bank_name: (body.bankName?.trim() || "BCA").slice(0, 24),
        bank_account_masked: (body.bankAccountMasked?.trim() || "**** 0000").slice(0, 24),
        owner_user_id: user.id,
        is_demo: false,
      })
      .select(MERCHANT_SELECT)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Gagal menyimpan toko baru." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, merchant: data }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mendaftarkan toko";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { user, isDemo } = await getAuthContext();
    if (!user && !isDemo) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }

    const body = (await req.json()) as {
      slug?: string;
      name?: string;
      city?: string;
      tier?: "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";
      bankName?: string;
      bankAccountMasked?: string;
      nmid?: string;
      shiftCutoff?: string;
      ownerWhatsapp?: string;
      rotateSecret?: boolean;
    };

    const slug = body.slug?.trim();
    if (!slug) {
      return NextResponse.json({ error: "Slug toko wajib disertakan." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data: target, error: findErr } = await supabase
      .from("merchants")
      .select("id, owner_user_id, is_demo")
      .eq("slug", slug)
      .maybeSingle();

    if (findErr || !target) {
      return NextResponse.json({ error: "Toko tidak ditemukan." }, { status: 404 });
    }

    const authorized = user ? target.owner_user_id === user.id : target.is_demo === true;
    if (!authorized) {
      return NextResponse.json({ error: "Tidak memiliki akses ke toko ini." }, { status: 403 });
    }

    const updates: Record<string, string> = {};
    if (body.name?.trim()) updates.name = body.name.trim().slice(0, 80);
    if (body.city?.trim()) updates.city = body.city.trim().slice(0, 60);
    if (
      body.tier === "UMI" ||
      body.tier === "UKM_REGULER" ||
      body.tier === "PENDIDIKAN" ||
      body.tier === "SPBU"
    ) {
      updates.tier = body.tier;
    }
    if (body.bankName?.trim()) updates.bank_name = body.bankName.trim().slice(0, 24);
    if (body.bankAccountMasked?.trim()) {
      updates.bank_account_masked = body.bankAccountMasked.trim().slice(0, 24);
    }
    if (body.nmid?.trim()) updates.nmid = body.nmid.trim().slice(0, 32);
    if (body.shiftCutoff?.trim()) updates.shift_cutoff = body.shiftCutoff.trim().slice(0, 10);
    if (typeof body.ownerWhatsapp === "string") {
      updates.owner_whatsapp = body.ownerWhatsapp.trim().slice(0, 32);
    }
    if (body.rotateSecret) {
      updates.webhook_secret = crypto.randomBytes(24).toString("hex");
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Tidak ada perubahan yang dikirim." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("merchants")
      .update(updates)
      .eq("id", target.id)
      .select(MERCHANT_SELECT)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Gagal memperbarui profil toko." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, merchant: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memperbarui toko";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
