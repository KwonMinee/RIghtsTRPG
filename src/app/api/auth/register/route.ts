import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/lib/models/Admin";
import { hashPassword, signSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name, inviteCode } = await req.json();

    if (!email || !password || !inviteCode) {
      return NextResponse.json({ error: "모든 항목을 입력해주세요." }, { status: 400 });
    }

    if (inviteCode !== process.env.ADMIN_INVITE_CODE) {
      return NextResponse.json({ error: "길드 마스터 초대 코드가 올바르지 않습니다." }, { status: 403 });
    }

    if (String(password).length < 4) {
      return NextResponse.json({ error: "비밀번호는 4자 이상이어야 합니다." }, { status: 400 });
    }

    await connectDB();
    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json({ error: "이미 가입된 이메일입니다." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const admin = await Admin.create({
      email: normalizedEmail,
      passwordHash,
      name: name || "관리자",
    });

    const token = await signSession(
      { sub: String(admin._id), email: admin.email, name: admin.name },
      true
    );

    const res = NextResponse.json({
      admin: { id: String(admin._id), email: admin.email, name: admin.name },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "회원가입 중 오류가 발생했습니다." }, { status: 500 });
  }
}
