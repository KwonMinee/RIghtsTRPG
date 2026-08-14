// Removes leftover documents in the "characters" collection that don't
// belong to this app's schema — identified by NOT having a `slug` field
// (every character this app creates always gets one). This is safer than
// matching by name/slug list, because it can never accidentally delete a
// real Rights' TRPG character, no matter what it's named.
//
// Run with: npm run purge:legacy-characters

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
const Character = mongoose.model("Character", CharacterSchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log(`MongoDB에 연결되었습니다: ${maskUri(MONGODB_URI)}`);

  const legacy = await Character.find({ slug: { $exists: false } });
  const valid = await Character.find({ slug: { $exists: true } });

  console.log(`\n정상 캐릭터 (slug 있음, 삭제 안 함): ${valid.length}명`);
  for (const c of valid) console.log(`  - ${c.name} (slug: ${c.slug})`);

  if (legacy.length === 0) {
    console.log("\n삭제할 예전 데이터가 없습니다. 이미 깨끗한 상태입니다.");
    await mongoose.disconnect();
    return;
  }

  console.log(`\n삭제 대상 (slug 없는 예전 데이터): ${legacy.length}개`);
  for (const c of legacy) console.log(`  - ${c.name || c.id || "(이름 없음)"}`);

  const confirmed = await confirm("\n위 목록을 삭제할까요? yes 를 입력하세요: ");
  if (!confirmed) {
    console.log("취소되었습니다. 아무것도 삭제하지 않았습니다.");
    await mongoose.disconnect();
    return;
  }

  const result = await Character.deleteMany({ slug: { $exists: false } });
  console.log(`\n완료: ${result.deletedCount}개 삭제했습니다. 남은 캐릭터: ${valid.map((c) => c.name).join(", ")}`);

  await mongoose.disconnect();
}

function maskUri(uri) {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:****@");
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
