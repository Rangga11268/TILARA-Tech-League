import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/db/supabaseClient";
import { setAuthCookies } from "@/lib/auth/serverAuth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Email atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        ownerName:
          (data.user.user_metadata?.owner_name as string | undefined) ||
          data.user.email?.split("@")[0] ||
          "Pemilik UMKM",
      },
    });
    setAuthCookies(res, data.session.access_token, data.session.refresh_token);
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal masuk";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
