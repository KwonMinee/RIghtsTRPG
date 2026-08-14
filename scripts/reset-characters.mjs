// Deletes EVERY character in the database (and their journal posts) — a
// full wipe, no exceptions. Use this when test characters have piled up
// and you just want a clean slate. Afterward, run `npm run seed` to
// restore the real three (샤로츠 / 다렉 / 아로스) with their proper
// images and data.
//
// Run with: npm run reset:characters

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import mongoose from "mongoose";

loadEnvFile(".env.local");
loadEnvFile(".env");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI가 설정되지 않았습니다. .env.local 파일을 먼저 만들어주세요 (.env.example 참고).");
  process.exit(1);
}

const CharacterSchema = new mongoose.Schema({}, { strict: false });
const PostSchema = new mongoose.Schema({}, { strict: false });
const Character = mongoose.model("Character", CharacterSchema);
const Post = mongoose.model("Post", PostSchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB에 연결되었습니다.");

  const all = await Character.find({});
  if (all.length === 0) {
    console.log("삭제할 캐릭터가 없습니다.");
    await mongoose.disconnect();
    return;
  }

  console.log(`\n다음 ${all.length}명의 캐릭터를 전부 삭제합니다 (관련 모험 일지도 함께 삭제됩니다):`);
  for (const c of all) {
    console.log(`  - ${c.name || "(이름 없음)"} (slug: ${c.slug})`);
  }

  const confirmed = await confirm("\n정말 전부 삭제할까요? yes 를 입력하세요: ");
  if (!confirmed) {
    console.log("취소되었습니다. 아무것도 삭제하지 않았습니다.");
    await mongoose.disconnect();
    return;
  }

  const ids = all.map((c) => c._id);
  const postResult = await Post.deleteMany({ refType: "character", refId: { $in: ids } });
  const charResult = await Character.deleteMany({});

  console.log(`\n완료: 캐릭터 ${charResult.deletedCount}명, 관련 일지 ${postResult.deletedCount}개 삭제했습니다.`);
  console.log(`캐릭터 게시판이 완전히 비었습니다. 샤로츠/다렉/아로스를 다시 넣으려면 다음을 실행하세요:`);
  console.log(`  npm run seed`);

  await mongoose.disconnect();
}

function confirm(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase() === "yes");
    });
  });
}

function loadEnvFile(filename) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
