import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Guestbook from "@/lib/models/Guestbook";
import { hashPassword } from "@/lib/auth";

const PAGE_SIZE = 5;

export async function GET(req: NextRequest) {
  await connectDB();
  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);
  const total = await Guestbook.countDocuments();
  const entries = await Guestbook.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .select("-passwordHash")
    .lean();

  return NextResponse.json({
    entries,
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    total,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { nickname, password, message } = await req.json();
    if (!nickname || !password || !message) {
      return NextResponse.json({ error: "닉네임, 비밀번호, 내용을 모두 입력해주세요." }, { status: 400 });
    }
    if (String(password).length < 4) {
      return NextResponse.json({ error: "비밀번호는 4자 이상으로 입력해주세요." }, { status: 400 });
    }

    await connectDB();
    const passwordHash = await hashPassword(password);
    const entry = await Guestbook.create({
      nickname: String(nickname).slice(0, 30),
      passwordHash,
      message: String(message).slice(0, 500),
    });

    const { passwordHash: _omit, ...rest } = entry.toObject();
    return NextResponse.json({ entry: rest }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "방명록 작성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
