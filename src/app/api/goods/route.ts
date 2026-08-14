import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Goods from "@/lib/models/Goods";
import { requireAdmin } from "@/lib/apiAuth";

export async function GET() {
  await connectDB();
  const goods = await Goods.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ goods });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: "굿즈 이름을 입력해주세요." }, { status: 400 });
    }

    await connectDB();
    const item = await Goods.create({
      title: body.title,
      category: body.category || "기타",
      image: body.image || "",
      description: body.description || "",
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "굿즈 등록 중 오류가 발생했습니다." }, { status: 500 });
  }
}
