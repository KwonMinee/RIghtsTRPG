import Link from "next/link";
import Image from "next/image";
import { getCharacters, getScenarios, getGoods, getGuestbookPage } from "@/lib/data";
import { ScenarioIcon, ScenarioTypeTag } from "@/components/ScenarioBadge";
import AdminOnly from "@/components/AdminOnly";
import type { Character, Scenario } from "@/types";

export const dynamic = "force-dynamic";

const CARD_BG: Record<string, string> = {
  yellow: "bg-pastelYellow",
  pink: "bg-pastelPink",
  mint: "bg-pastelMint",
};

export default async function HomePage() {
  const [characters, scenarios, goods, guestbook] = await Promise.all([
    getCharacters(),
    getScenarios(),
    getGoods(),
    getGuestbookPage(1, 2),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="absolute inset-0">
          <Image src="/assets/hero-banner.png" alt="" fill priority className="object-cover" />
          <div className="absolute inset-0 bg-nightPurple2/25" />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 py-20">
          <p className="mb-3 inline-flex items-center gap-2 rounded-md border-2 border-white/70 bg-white/10 px-3 py-1 font-pixel text-xs text-white backdrop-blur-sm">
            ✦ ADVENTURE JOURNAL &amp; CHARACTER ARCHIVE
          </p>
          <h1 className="font-pixel text-4xl text-white drop-shadow-[3px_3px_0_#241B3D] md:text-6xl">
            D&amp;D 모험의 기록
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 md:text-base">
            스타듀밸리 스타일로 다시 피어난 우리 팀의 TRPG 판타지 대서사시. 빛바랜 가죽
            장서처럼 소중히 기록된 영웅들의 흔적을 엿보세요.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/archive" className="pixel-btn">
              <Image src="/assets/hand.png" alt="" width={16} height={16} />
              모험지 아카이브 가기
            </Link>
            <Link href="/guestbook" className="pixel-btn-outline">
              방명록 남기기
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="section-title">모험가 프로필 (Active Heroes)</h2>
            <p className="mt-1 text-sm text-ink2">
              지금 이 순간에도 주사위를 굴리며 역사를 써내려가는 영웅들입니다.
            </p>
          </div>
          <AdminOnly>
            <Link href="/admin/characters/new" className="pixel-btn-sm">
              + 캐릭터 추가
            </Link>
          </AdminOnly>
        </div>

        {characters.length === 0 ? (
          <EmptyState text="아직 등록된 캐릭터가 없습니다." />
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
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="section-title">캠페인 일지 (Scenario Logs)</h2>
            <p className="mt-1 text-sm text-ink2">영웅들이 지나온 발자취, 마주쳤던 시련들과 영광의 순간들.</p>
          </div>
          <AdminOnly>
            <Link href="/admin/scenarios/new" className="pixel-btn-sm">
              + 새 시나리오 추가
            </Link>
          </AdminOnly>
        </div>

        {scenarios.length === 0 ? (
          <EmptyState text="아직 등록된 시나리오가 없습니다." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {scenarios.map((s: Scenario) => (
              <Link key={s._id} href={`/archive/${s.slug}`} className="pixel-panel flex items-start gap-4 p-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-lilac/40">
                  <ScenarioIcon icon={s.icon} size={28} />
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <ScenarioTypeTag type={s.type} />
                    <h3 className="font-pixel text-base text-ink">{s.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-ink2">{s.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="section-title">보물창고 (Goods Preview)</h2>
              <Link href="/goods" className="font-pixel text-xs text-ink2 hover:text-ink">
                MORE →
              </Link>
            </div>
            {goods.length === 0 ? (
              <EmptyState text="아직 등록된 굿즈가 없습니다." />
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {goods.slice(0, 2).map((g: any) => (
                  <Link key={g._id} href="/goods" className="pixel-panel overflow-hidden">
                    <div className="aspect-square w-full bg-lilac/30">
                      {g.image ? (
                        <img src={g.image} alt={g.title} className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <p className="p-2 text-xs font-semibold text-ink">{g.title}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="section-title">모험가 방문록 (Guestbook)</h2>
              <Link href="/guestbook" className="font-pixel text-xs text-ink2 hover:text-ink">
                WRITE →
              </Link>
            </div>
            {guestbook.entries.length === 0 ? (
              <EmptyState text="아직 방명록이 없습니다. 첫 메시지를 남겨보세요!" />
            ) : (
              <div className="space-y-3">
                {guestbook.entries.map((g: any) => (
                  <div key={g._id} className="pixel-panel flex items-start gap-2 p-4">
                    <Image src="/assets/mail.png" alt="" width={18} height={18} className="mt-0.5" />
                    <p className="text-sm text-ink">
                      <span className="font-semibold">{g.nickname}:</span> {g.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="pixel-panel border-dashed p-8 text-center text-sm text-ink2">{text}</div>
  );
}
