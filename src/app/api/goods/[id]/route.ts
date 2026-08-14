import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Goods from "@/lib/models/Goods";
import { requireAdmin } from "@/lib/apiAuth";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const item = await Goods.findById(params.id).lean();
  if (!item) {
    return NextResponse.json({ error: "굿즈를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ item });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();
  const body = await req.json();
  const item = await Goods.findById(params.id);
  if (!item) {
    return NextResponse.json({ error: "굿즈를 찾을 수 없습니다." }, { status: 404 });
  }
  const editable = ["title", "category", "image", "description"] as const;
  for (const key of editable) {
    if (body[key] !== undefined) (item as any)[key] = body[key];
  }
  await item.save();
  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();
  const item = await Goods.findByIdAndDelete(params.id);
  if (!item) {
    return NextResponse.json({ error: "굿즈를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
