// Seeds MongoDB with the initial site structure requested by the client:
//   - 3 characters: 샤로츠(레인저), 다렉(바바리안), 아로스(바드)
//   - 4 scenarios: 스트라드의 저주(장편), 판델버의 잃어버린 광산(단편),
//                  절멸의 무덤(장편), 스톰렉섬의 드래곤(단편)
//   - 1 bootstrap admin account (from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
// It intentionally creates ZERO example posts / goods / guestbook entries,
// so every board starts empty and ready for the real admin to fill in.
//
// Run with: npm run seed

import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

loadEnvFile(".env.local");
loadEnvFile(".env");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI가 설정되지 않았습니다. .env.local 파일을 먼저 만들어주세요 (.env.example 참고).");
  process.exit(1);
}

const CharacterSchema = new mongoose.Schema({}, { strict: false });
const ScenarioSchema = new mongoose.Schema({}, { strict: false });
const AdminSchema = new mongoose.Schema({}, { strict: false });

const Character = mongoose.model("Character", CharacterSchema);
const Scenario = mongoose.model("Scenario", ScenarioSchema);
const Admin = mongoose.model("Admin", AdminSchema);

// 캐릭터 데이터는 이름 / 종족 / 클래스 / 성향 / 배경 / 이미지만 관리합니다.
// slug(URL용 고유 주소), 카드 색상, 정렬 순서는 아래에서 배열 순서에 맞춰
// 자동으로 채워집니다 (CHARACTER_SLUGS, CARD_COLORS 참고).
const CHARACTERS = [
  {
    name: "샤로츠",
    race: "우드엘프",
    className: "레인저",
    alignment: "중립 선",
    image: "/assets/sarotz-ranger.png",
    background: "새벽녘 숲 그늘에서 조용히 활시위를 당기는 치명적이고 은밀한 숲의 감시자.",
  },
  {
    name: "다렉",
    race: "드워프",
    className: "바바리안",
    alignment: "질서 중립",
    image: "/assets/darek-barbarian.png",
    background:
      "산맥의 수호자, 굳센 의지와 거대한 대지분쇄기 도끼를 쥐고 아군을 엄호하는 돌격대장.",
  },
  {
    name: "아로스",
    race: "티플링",
    className: "바드",
    alignment: "혼돈 선",
    image: "/assets/aros-bard.png",
    background: "환상적인 음률과 교묘한 혀놀림으로 운명을 조율하는 매혹적인 하프 연주자.",
  },
];

// CHARACTERS 배열과 같은 순서로 매칭됩니다 (0번=샤로츠, 1번=다렉, 2번=아로스).
const CHARACTER_SLUGS = ["sarotz", "darek", "aros"];
const CARD_COLORS = ["mint", "yellow", "pink"];

const SCENARIOS = [
  {
    slug: "curse-of-strahd",
    title: "스트라드의 저주",
    titleEn: "Curse of Strahd",
    type: "long",
    icon: "skull",
    summary:
      "바로비아의 짙은 아침 안개 너머, 어두운 성채 고성 바리 차가운 뱀파이어의 성배가 기다립니다.",
    levelRange: "Lv. 1 - 10",
    playTime: "",
    dm: "",
    order: 0,
  },
  {
    slug: "lost-mine-of-phandelver",
    title: "판델버의 잃어버린 광산",
    titleEn: "Lost Mine of Phandelver",
    type: "short",
    icon: "pickaxe",
    summary:
      "숨겨진 마법 광산과 전설적인 부를 쫓는 초심자 모험가들의 기나긴 고전적 모험의 서막.",
    levelRange: "Lv. 1 - 5",
    playTime: "",
    dm: "",
    order: 1,
  },
  {
    slug: "tomb-of-annihilation",
    title: "절멸의 무덤",
    titleEn: "Tomb of Annihilation",
    type: "long",
    icon: "skull",
    summary:
      "죽음을 속이는 리치의 저주로 황폐해진 숲, 울창한 밀림 속에 숨겨진 고대 유적으로 향하는 함정 가득한 여정.",
    levelRange: "Lv. 1 - 11",
    playTime: "",
    dm: "",
    order: 2,
  },
  {
    slug: "stormwreck-isle",
    title: "스톰렉섬의 드래곤",
    titleEn: "Dragons of Stormwreck Isle",
    type: "short",
    icon: "lightning",
    summary: "푸른 번개가 번뜩이는 비밀의 섬, 고대 드래곤들의 해묵은 전쟁이 다시금 불씨를 지핍니다.",
    levelRange: "Lv. 1 - 3",
    playTime: "",
    dm: "",
    order: 3,
  },
];

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB에 연결되었습니다.");

  for (let i = 0; i < CHARACTERS.length; i++) {
    const data = {
      ...CHARACTERS[i],
      slug: CHARACTER_SLUGS[i],
      cardColor: CARD_COLORS[i % CARD_COLORS.length],
      order: i,
    };
    const res = await Character.updateOne({ slug: data.slug }, { $setOnInsert: data }, { upsert: true });
    console.log(res.upsertedCount ? `+ 캐릭터 생성: ${data.name}` : `= 캐릭터 이미 존재: ${data.name}`);
  }

  const savedCharacters = await Character.find({ slug: { $in: CHARACTER_SLUGS } });
  const bySlug = Object.fromEntries(savedCharacters.map((c) => [c.slug, c._id]));

  const participantsByScenario = {
    "curse-of-strahd": ["darek", "aros", "sarotz"],
    "lost-mine-of-phandelver": ["darek", "sarotz"],
    "tomb-of-annihilation": ["darek", "aros", "sarotz"],
    "stormwreck-isle": ["aros", "sarotz"],
  };

  for (const data of SCENARIOS) {
    const participants = (participantsByScenario[data.slug] || [])
      .map((slug) => bySlug[slug])
      .filter(Boolean);
    const res = await Scenario.updateOne(
      { slug: data.slug },
      { $setOnInsert: { ...data, participants } },
      { upsert: true }
    );
    console.log(res.upsertedCount ? `+ 시나리오 생성: ${data.title}` : `= 시나리오 이미 존재: ${data.title}`);
  }

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "").toLowerCase().trim();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existing = await Admin.findOne({ email: adminEmail });
    if (!existing) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await Admin.create({ email: adminEmail, passwordHash, name: "관리자" });
      console.log(`+ 관리자 계정 생성: ${adminEmail}`);
    } else {
      console.log(`= 관리자 계정 이미 존재: ${adminEmail}`);
    }
  } else {
    console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD가 설정되지 않아 관리자 계정 생성을 건너뜁니다.");
  }

  console.log("시드 작업이 완료되었습니다. (게시글/굿즈/방명록은 비워둔 상태입니다)");
  await mongoose.disconnect();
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
