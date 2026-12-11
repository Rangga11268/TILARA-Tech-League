import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { createClient, type User } from "@supabase/supabase-js";

export const ACCESS_COOKIE = "tilara_at";
export const REFRESH_COOKIE = "tilara_rt";
export const DEMO_COOKIE = "tilara_demo";

export interface AuthContext {
  user: User | null;
  isDemo: boolean;
}

function createAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase environment variables.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function setAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken: string
) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  res.cookies.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  res.cookies.delete(DEMO_COOKIE);
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  res.cookies.delete(DEMO_COOKIE);
}

export async function getAuthContext(): Promise<AuthContext> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const isDemo = cookieStore.get(DEMO_COOKIE)?.value === "1";

  if (!accessToken) {
    return { user: null, isDemo };
  }

  try {
    const supabase = createAuthClient();
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (!error && data.user) {
      return { user: data.user, isDemo: false };
    }
  } catch {
    // Fall through to unauthenticated / demo
  }

  return { user: null, isDemo };
}
