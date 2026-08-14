import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/lib/models/Admin";
import { comparePassword, hashPassword } from "@/lib/auth";
import { getSession } from "@/lib/apiAuth";

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session) {
    return NextResponse.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });
  }

  try {
    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "현재 비밀번호와 새 비밀번호를 모두 입력해주세요." }, { status: 400 });
    }
    if (String(newPassword).length < 4) {
      return NextResponse.json({ error: "새 비밀번호는 4자 이상이어야 합니다." }, { status: 400 });
    }

    await connectDB();
    const admin = await Admin.findById(session.sub);
    if (!admin) {
      return NextResponse.json({ error: "계정을 찾을 수 없습니다." }, { status: 404 });
    }

    const valid = await comparePassword(currentPassword, admin.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "현재 비밀번호가 일치하지 않습니다." }, { status: 403 });
    }

    admin.passwordHash = await hashPassword(newPassword);
    await admin.save();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "비밀번호 변경 중 오류가 발생했습니다." }, { status: 500 });
  }
}
