import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Character from "@/lib/models/Character";
import Post from "@/lib/models/Post";
import { requireAdmin } from "@/lib/apiAuth";

// Deletes characters that don't belong to this app's schema (identified by
// missing the `slug` field, which every character this app creates always
// gets). Runs inside the already-connected deployed server, so it always
// targets whatever database this deployment is actually using — no risk of
// accidentally hitting a different DB than a local script would.
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  await connectDB();

  const legacy = await Character.find({ slug: { $exists: false } });
  if (legacy.length === 0) {
    return NextResponse.json({ deletedCount: 0, deletedPosts: 0 });
  }

  const ids = legacy.map((c) => c._id);
  const postResult = await Post.deleteMany({ refType: "character", refId: { $in: ids } });
  const charResult = await Character.deleteMany({ _id: { $in: ids } });

  return NextResponse.json({
    deletedCount: charResult.deletedCount,
    deletedPosts: postResult.deletedCount,
  });
}
