// Deletes every character EXCEPT 샤로츠(sarotz) / 다렉(darek) / 아로스(aros),
// along with any journal posts written for the removed characters. Useful
// after testing the admin "+ 캐릭터 추가" form and ending up with extra
// characters you don't want to keep.
//
// Run with: npm run cleanup:characters
//
// You can also do this by hand from the site itself:
// /admin/dashboard → 캐릭터 관리 탭 → 삭제 버튼. This script is just a
// faster way to do it in one shot from the terminal.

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

const KEEP_SLUGS = ["sarotz", "darek", "aros"];

const CharacterSchema = new mongoose.Schema({}, { strict: false });
const PostSchema = new mongoose.Schema({}, { strict: false });
const Character = mongoose.model("Character", CharacterSchema);
const Post = mongoose.model("Post", PostSchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB에 연결되었습니다.");

  const toRemove = await Character.find({ slug: { $nin: KEEP_SLUGS } });

  if (toRemove.length === 0) {
    console.log(`삭제할 캐릭터가 없습니다. (샤로츠/다렉/아로스 ${KEEP_SLUGS.length}명만 존재)`);
    await mongoose.disconnect();
    return;
  }

  console.log(`\n다음 ${toRemove.length}명의 캐릭터를 삭제합니다 (관련 모험 일지도 함께 삭제됩니다):`);
  for (const c of toRemove) {
    console.log(`  - ${c.name || "(이름 없음)"} (slug: ${c.slug})`);
  }

  const confirmed = await confirm("\n정말 삭제할까요? yes 를 입력하세요: ");
  if (!confirmed) {
    console.log("취소되었습니다. 아무것도 삭제하지 않았습니다.");
    await mongoose.disconnect();
    return;
  }

  const ids = toRemove.map((c) => c._id);
  const postResult = await Post.deleteMany({ refType: "character", refId: { $in: ids } });
  const charResult = await Character.deleteMany({ _id: { $in: ids } });

  console.log(`\n완료: 캐릭터 ${charResult.deletedCount}명, 관련 일지 ${postResult.deletedCount}개 삭제했습니다.`);
  console.log(`남은 캐릭터: 샤로츠, 다렉, 아로스`);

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
