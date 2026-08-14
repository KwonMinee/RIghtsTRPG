import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Scenario from "@/lib/models/Scenario";
import { requireAdmin } from "@/lib/apiAuth";
import { uniqueSlug } from "@/lib/slugify";

export async function GET(req: NextRequest) {
  await connectDB();
  const type = req.nextUrl.searchParams.get("type");
  const query = type === "long" || type === "short" ? { type } : {};
  const scenarios = await Scenario.find(query)
    .sort({ order: 1, createdAt: 1 })
    .populate("participants", "name nameEn slug image")
    .lean();
  return NextResponse.json({ scenarios });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    if (!body.title || !body.type) {
      return NextResponse.json({ error: "시나리오 제목과 유형을 입력해주세요." }, { status: 400 });
    }

    await connectDB();
    const slug = await uniqueSlug(body.titleEn || body.title, async (s) => {
      return Boolean(await Scenario.findOne({ slug: s }));
    });
    const count = await Scenario.countDocuments();

    const scenario = await Scenario.create({
      slug,
      title: body.title,
      titleEn: body.titleEn || "",
      type: body.type,
      icon: body.icon || (body.type === "long" ? "skull" : "lightning"),
      summary: body.summary || "",
      levelRange: body.levelRange || "",
      playTime: body.playTime || "",
      dm: body.dm || "",
      participants: Array.isArray(body.participants) ? body.participants : [],
      order: count,
    });

    return NextResponse.json({ scenario }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "시나리오 생성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
