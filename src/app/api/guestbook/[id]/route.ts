import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Guestbook from "@/lib/models/Guestbook";
import { comparePassword } from "@/lib/auth";
import { getSession } from "@/lib/apiAuth";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const entry = await Guestbook.findById(params.id);
  if (!entry) {
    return NextResponse.json({ error: "메시지를 찾을 수 없습니다." }, { status: 404 });
  }

  const session = await getSession(req);
  if (session) {
    await entry.deleteOne();
    return NextResponse.json({ ok: true });
  }

  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!password) {
    return NextResponse.json({ error: "삭제 비밀번호를 입력해주세요." }, { status: 400 });
  }
  const valid = await comparePassword(password, entry.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 403 });
  }
  await entry.deleteOne();
  return NextResponse.json({ ok: true });
}
