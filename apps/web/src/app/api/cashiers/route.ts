import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/serverAuth";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";

async function resolveAuthorizedMerchant(slug: string) {
  const { user, isDemo } = await getAuthContext();
  if (!user && !isDemo) {
    return { error: "Autentikasi diperlukan.", status: 401 as const, merchant: null };
  }

  const supabase = getSupabaseServerClient();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, owner_user_id, is_demo")
    .eq("slug", slug)
    .maybeSingle();

  if (!merchant) {
    return { error: "Toko tidak ditemukan.", status: 404 as const, merchant: null };
  }

  const allowed = user ? merchant.owner_user_id === user.id : merchant.is_demo === true;
  if (!allowed) {
    return { error: "Tidak memiliki akses ke toko ini.", status: 403 as const, merchant: null };
  }

  return { error: null, status: 200 as const, merchant };
}

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("merchant") ?? "kedai-kopi-dramaga";
    const auth = await resolveAuthorizedMerchant(slug);
    if (!auth.merchant) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("merchant_cashiers")
      .select("id, name, desk_label, is_active, created_at")
      .eq("merchant_id", auth.merchant.id)
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ cashiers: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat daftar kasir";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      merchantSlug?: string;
      name?: string;
      deskLabel?: string;
    };

    const slug = body.merchantSlug?.trim() || "kedai-kopi-dramaga";
    const auth = await resolveAuthorizedMerchant(slug);
    if (!auth.merchant) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const name = body.name?.trim();
    if (!name || name.length < 2 || name.length > 64) {
      return NextResponse.json(
        { error: "Nama kasir wajib diisi (2-64 karakter)." },
        { status: 400 }
      );
    }

    const deskLabel = (body.deskLabel?.trim() || "Meja Kasir").slice(0, 40);
    const supabase = getSupabaseServerClient();

    const { data, error } = await supabase
      .from("merchant_cashiers")
      .insert({
        merchant_id: auth.merchant.id,
        name,
        desk_label: deskLabel,
        is_active: true,
      })
      .select("id, name, desk_label, is_active, created_at")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Gagal menambahkan kasir (mungkin nama sudah ada)." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, cashier: data }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menambahkan kasir";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      merchantSlug?: string;
      id?: string;
      isActive?: boolean;
    };

    const slug = body.merchantSlug?.trim() || "kedai-kopi-dramaga";
    const auth = await resolveAuthorizedMerchant(slug);
    if (!auth.merchant) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (!body.id || typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "ID kasir dan status wajib diisi." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("merchant_cashiers")
      .update({ is_active: body.isActive })
      .eq("id", body.id)
      .eq("merchant_id", auth.merchant.id)
      .select("id, name, desk_label, is_active, created_at")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: error?.message || "Kasir tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, cashier: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memperbarui status kasir";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    const slug = req.nextUrl.searchParams.get("merchant") ?? "kedai-kopi-dramaga";
    const auth = await resolveAuthorizedMerchant(slug);
    if (!auth.merchant) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (!id) {
      return NextResponse.json({ error: "ID kasir wajib diisi." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { error } = await supabase
      .from("merchant_cashiers")
      .delete()
      .eq("id", id)
      .eq("merchant_id", auth.merchant.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menghapus kasir";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
