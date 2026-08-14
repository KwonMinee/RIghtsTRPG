import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/lib/models/Post";
import { requireAdmin } from "@/lib/apiAuth";

export async function GET(req: NextRequest) {
  await connectDB();
  const refType = req.nextUrl.searchParams.get("refType");
  const refId = req.nextUrl.searchParams.get("refId");

  const query: Record<string, unknown> = {};
  if (refType) query.refType = refType;
  if (refId) query.refId = refId;

  const posts = await Post.find(query).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    if (!body.title || !body.refType || !body.refId) {
      return NextResponse.json({ error: "필수 항목이 누락되었습니다." }, { status: 400 });
    }

    await connectDB();
    const post = await Post.create({
      refType: body.refType,
      refId: body.refId,
      title: body.title,
      author: body.author || "",
      content: body.content || "",
      coverImage: body.coverImage || "",
      tags: Array.isArray(body.tags) ? body.tags : [],
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "게시글 작성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
