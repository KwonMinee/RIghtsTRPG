import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/lib/models/Admin";
import { comparePassword, signSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password, remember } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "이메일과 비밀번호를 입력해주세요." }, { status: 400 });
    }

    await connectDB();
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    if (!admin) {
      return NextResponse.json({ error: "등록되지 않은 관리자 이메일입니다." }, { status: 401 });
    }

    const valid = await comparePassword(password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 401 });
    }

    const token = await signSession(
      { sub: String(admin._id), email: admin.email, name: admin.name },
      Boolean(remember)
    );

    const res = NextResponse.json({
      admin: { id: String(admin._id), email: admin.email, name: admin.name },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
    });
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "로그인 중 오류가 발생했습니다." }, { status: 500 });
  }
}
