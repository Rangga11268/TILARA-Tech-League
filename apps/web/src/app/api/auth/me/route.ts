import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/serverAuth";

export async function GET() {
  const { user, isDemo } = await getAuthContext();
  if (user) {
    return NextResponse.json({
      authenticated: true,
      isDemo: false,
      user: {
        id: user.id,
        email: user.email,
        ownerName:
          (user.user_metadata?.owner_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Pemilik UMKM",
      },
    });
  }

  return NextResponse.json({
    authenticated: false,
    isDemo,
    user: null,
  });
}
