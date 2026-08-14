import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/apiAuth";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) {
    return NextResponse.json({ admin: null }, { status: 200 });
  }
  return NextResponse.json({
    admin: { id: session.sub, email: session.email, name: session.name },
  });
}
