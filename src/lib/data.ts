import { connectDB } from "@/lib/mongodb";
import Character from "@/lib/models/Character";
import Scenario from "@/lib/models/Scenario";
import Goods from "@/lib/models/Goods";
import Post from "@/lib/models/Post";
import Guestbook from "@/lib/models/Guestbook";

// Small server-side data helpers shared by the public pages. Using these
// directly (instead of round-tripping through our own /api routes) keeps
// server component rendering fast and avoids needing an absolute base URL
// during server-side fetches.

export async function getCharacters() {
  await connectDB();
  const characters = await Character.find().sort({ order: 1, createdAt: 1 }).lean();
  return JSON.parse(JSON.stringify(characters));
}

export async function getCharacterBySlug(slug: string) {
  await connectDB();
  const character = await Character.findOne({ slug }).lean();
  return character ? JSON.parse(JSON.stringify(character)) : null;
}

export async function getScenarios(type?: "long" | "short") {
  await connectDB();
  const query = type ? { type } : {};
  const scenarios = await Scenario.find(query)
    .sort({ order: 1, createdAt: 1 })
    .populate("participants", "name nameEn slug image")
    .lean();
  return JSON.parse(JSON.stringify(scenarios));
}

export async function getScenarioBySlug(slug: string) {
  await connectDB();
  const scenario = await Scenario.findOne({ slug })
    .populate("participants", "name nameEn slug image")
    .lean();
  return scenario ? JSON.parse(JSON.stringify(scenario)) : null;
}

export async function getPosts(refType: "scenario" | "character", refId: string) {
  await connectDB();
  const posts = await Post.find({ refType, refId }).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(posts));
}

export async function getPostCounts(refType: "scenario" | "character") {
  await connectDB();
  const rows = await Post.aggregate([
    { $match: { refType } },
    { $group: { _id: "$refId", count: { $sum: 1 } } },
  ]);
  const map: Record<string, number> = {};
  for (const row of rows) map[String(row._id)] = row.count;
  return map;
}

export async function getGoods() {
  await connectDB();
  const goods = await Goods.find().sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(goods));
}

export async function getGuestbookPage(page = 1, pageSize = 5) {
  await connectDB();
  const total = await Guestbook.countDocuments();
  const entries = await Guestbook.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .select("-passwordHash")
    .lean();
  return {
    entries: JSON.parse(JSON.stringify(entries)),
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    page,
  };
}
