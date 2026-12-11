import { NextResponse } from "next/server";
import { ACCESS_COOKIE, DEMO_COOKIE, REFRESH_COOKIE } from "@/lib/auth/serverAuth";

export async function POST() {
  const res = NextResponse.json({ ok: true, mode: "demo" });
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  res.cookies.set(DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return res;
}
