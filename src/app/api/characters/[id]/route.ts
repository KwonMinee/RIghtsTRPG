import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Character from "@/lib/models/Character";
import Post from "@/lib/models/Post";
import { requireAdmin } from "@/lib/apiAuth";

// `id` may be either a Mongo ObjectId or a public slug.
async function findCharacter(id: string) {
  const isObjectId = /^[a-f0-9]{24}$/i.test(id);
  return isObjectId ? Character.findById(id) : Character.findOne({ slug: id });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const character = await findCharacter(params.id);
  if (!character) {
    return NextResponse.json({ error: "캐릭터를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ character });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();
  const body = await req.json();
  const character = await findCharacter(params.id);
  if (!character) {
    return NextResponse.json({ error: "캐릭터를 찾을 수 없습니다." }, { status: 404 });
  }

  const editable = [
    "name", "nameEn", "title", "race", "className", "alignment",
    "level", "hp", "maxHp", "image", "cardColor", "background", "order",
  ] as const;
  for (const key of editable) {
    if (body[key] !== undefined) (character as any)[key] = body[key];
  }
  await character.save();
  return NextResponse.json({ character });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();
  const character = await findCharacter(params.id);
  if (!character) {
    return NextResponse.json({ error: "캐릭터를 찾을 수 없습니다." }, { status: 404 });
  }
  await Post.deleteMany({ refType: "character", refId: character._id });
  await character.deleteOne();
  return NextResponse.json({ ok: true });
}
