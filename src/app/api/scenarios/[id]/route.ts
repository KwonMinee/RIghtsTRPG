import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Scenario from "@/lib/models/Scenario";
import Post from "@/lib/models/Post";
import { requireAdmin } from "@/lib/apiAuth";

async function findScenario(id: string) {
  const isObjectId = /^[a-f0-9]{24}$/i.test(id);
  const query = isObjectId ? Scenario.findById(id) : Scenario.findOne({ slug: id });
  return query.populate("participants", "name nameEn slug image");
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const scenario = await findScenario(params.id);
  if (!scenario) {
    return NextResponse.json({ error: "시나리오를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ scenario });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();
  const body = await req.json();
  const isObjectId = /^[a-f0-9]{24}$/i.test(params.id);
  const scenario = isObjectId
    ? await Scenario.findById(params.id)
    : await Scenario.findOne({ slug: params.id });
  if (!scenario) {
    return NextResponse.json({ error: "시나리오를 찾을 수 없습니다." }, { status: 404 });
  }

  const editable = [
    "title", "titleEn", "type", "icon", "summary",
    "levelRange", "playTime", "dm", "participants", "order",
  ] as const;
  for (const key of editable) {
    if (body[key] !== undefined) (scenario as any)[key] = body[key];
  }
  await scenario.save();
  return NextResponse.json({ scenario });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();
  const isObjectId = /^[a-f0-9]{24}$/i.test(params.id);
  const scenario = isObjectId
    ? await Scenario.findById(params.id)
    : await Scenario.findOne({ slug: params.id });
  if (!scenario) {
    return NextResponse.json({ error: "시나리오를 찾을 수 없습니다." }, { status: 404 });
  }
  await Post.deleteMany({ refType: "scenario", refId: scenario._id });
  await scenario.deleteOne();
  return NextResponse.json({ ok: true });
}
