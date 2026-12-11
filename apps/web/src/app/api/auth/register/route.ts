import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";
import { setAuthCookies } from "@/lib/auth/serverAuth";

function toSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || `toko-${Date.now().toString().slice(-5)}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      ownerName?: string;
      businessName?: string;
      email?: string;
      password?: string;
      tier?: "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";
    };

    const ownerName = body.ownerName?.trim() || "Pemilik UMKM";
    const businessName = body.businessName?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";
    const tier =
      body.tier === "UMI" ||
      body.tier === "UKM_REGULER" ||
      body.tier === "PENDIDIKAN" ||
      body.tier === "SPBU"
        ? body.tier
        : "UKM_REGULER";

    if (!businessName || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Nama toko, email valid, dan kata sandi minimal 6 karakter wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { owner_name: ownerName },
      },
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Pendaftaran akun gagal." },
        { status: 400 }
      );
    }

    let slug = toSlug(businessName);
    const { data: existing } = await supabase
      .from("merchants")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const nmid = `ID1026${Math.floor(100000000 + Math.random() * 900000000)}`;
    const { data: merchant, error: mErr } = await supabase
      .from("merchants")
      .insert({
        slug,
        name: businessName.slice(0, 80),
        city: "Indonesia",
        tier,
        nmid,
        bank_name: "BCA",
        bank_account_masked: "**** 0000",
        owner_user_id: data.user.id,
        is_demo: false,
      })
      .select("id, slug, name, tier")
      .single();

    if (mErr) {
      return NextResponse.json({ error: mErr.message }, { status: 500 });
    }

    const res = NextResponse.json(
      {
        ok: true,
        requiresEmailConfirmation: !data.session,
        merchant,
        user: {
          id: data.user.id,
          email: data.user.email,
          ownerName,
        },
      },
      { status: 201 }
    );

    if (data.session) {
      setAuthCookies(res, data.session.access_token, data.session.refresh_token);
    }
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mendaftar";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
