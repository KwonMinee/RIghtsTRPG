import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Keep this in sync with SESSION_COOKIE in src/lib/auth.ts. Duplicated here
// (rather than imported) so this Edge-runtime middleware never pulls in
// bcryptjs / mongoose-adjacent code from lib/auth.ts into its bundle.
const SESSION_COOKIE = "rights_trpg_session";

// Protects every /admin page except the login/register screen itself.
// Runs on the Edge runtime, so we verify the JWT directly with `jose`
// here rather than importing the mongoose-backed helpers.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return NextResponse.next();
  } catch {
    const res = NextResponse.redirect(new URL("/admin/login", req.url));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
