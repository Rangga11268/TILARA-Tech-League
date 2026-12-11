import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/cashier-check",
  "/audit",
  "/disputes",
  "/reports",
  "/integrations",
  "/history",
  "/settings",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasAccess = Boolean(req.cookies.get("tilara_at")?.value);
  const isDemo = req.cookies.get("tilara_demo")?.value === "1";

  if (!hasAccess && !isDemo) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/cashier-check/:path*",
    "/audit/:path*",
    "/disputes/:path*",
    "/reports/:path*",
    "/integrations/:path*",
    "/history/:path*",
    "/settings/:path*",
  ],
};
