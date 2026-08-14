import Link from "next/link";
import { getCharacters } from "@/lib/data";
import AdminOnly from "@/components/AdminOnly";
import FabLink from "@/components/FabLink";
import type { Character } from "@/types";

export const dynamic = "force-dynamic";

const CARD_BG: Record<string, string> = {
  yellow: "bg-pastelYellow",
  pink: "bg-pastelPink",
  mint: "bg-pastelMint",
};

export default async function CharactersPage() {
  const characters = await getCharacters();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-8 text-center">
        <h1 className="section-title">모험가 프로필 (Active Heroes)</h1>
        <p className="mt-2 text-sm text-ink2">
          Rights&apos; TRPG 파티에서 활약 중인 캐릭터들을 만나보세요.
        </p>
      </div>

      <div className="mb-6 flex justify-end">
        <AdminOnly>
          <FabLink href="/admin/characters/new">+ 캐릭터 추가</FabLink>
        </AdminOnly>
      </div>

      {characters.length === 0 ? (
        <div className="pixel-panel border-dashed p-10 text-center text-sm text-ink2">
          아직 등록된 캐릭터가 없습니다.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {characters.map((c: Character) => (
            <Link
              key={c._id}
              href={`/characters/${c.slug}`}
              className={`pixel-card flex flex-col p-5 ${CARD_BG[c.cardColor] || "bg-pastelYellow"}`}
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="h-16 w-16 overflow-hidden rounded-md border-2 border-ink bg-white">
                  {c.image ? (
                    <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div>
                  <h3 className="font-pixel text-lg text-ink">
                    {c.name} {c.nameEn ? `(${c.nameEn})` : ""}
                  </h3>
                  <span className="pixel-badge mt-1 bg-white/70">
                    {[c.race, c.className].filter(Boolean).join(" ")}
                  </span>
                </div>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-ink/90">{c.title}</p>
              <span className="mt-4 text-sm font-semibold text-ink">캐릭터 시트 및 일지 보기 →</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
