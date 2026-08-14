import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Character from "@/lib/models/Character";
import { requireAdmin } from "@/lib/apiAuth";
import { uniqueSlug } from "@/lib/slugify";

export async function GET() {
  await connectDB();
  const characters = await Character.find().sort({ order: 1, createdAt: 1 }).lean();
  return NextResponse.json({ characters });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    if (!body.name) {
      return NextResponse.json({ error: "캐릭터 이름을 입력해주세요." }, { status: 400 });
    }

    await connectDB();
    const slug = await uniqueSlug(body.nameEn || body.name, async (s) => {
      return Boolean(await Character.findOne({ slug: s }));
    });

    const count = await Character.countDocuments();

    const character = await Character.create({
      slug,
      name: body.name,
      nameEn: body.nameEn || "",
      title: body.title || "",
      race: body.race || "",
      className: body.className || "",
      alignment: body.alignment || "",
      level: Number(body.level) || 1,
      hp: Number(body.hp) || 10,
      maxHp: Number(body.maxHp) || 10,
      image: body.image || "",
      cardColor: body.cardColor || "yellow",
      background: body.background || "",
      order: count,
    });

    return NextResponse.json({ character }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "캐릭터 생성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
