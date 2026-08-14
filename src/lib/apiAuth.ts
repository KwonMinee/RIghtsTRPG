import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/**
 * Reads and verifies the admin session cookie from an API route request.
 * Returns the decoded session payload, or null if not logged in.
 */
export async function getSession(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/**
 * Guard for write API routes. Returns a 401 NextResponse if the caller is
 * not an authenticated admin, otherwise returns null (meaning "continue").
 */
export async function requireAdmin(req: NextRequest) {
  const session = await getSession(req);
  if (!session) {
    return NextResponse.json(
      { error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }
  return null;
}
