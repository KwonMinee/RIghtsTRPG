import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenarioBySlug, getPosts } from "@/lib/data";
import { ScenarioIcon, ScenarioTypeTag } from "@/components/ScenarioBadge";
import AdminOnly from "@/components/AdminOnly";
import ConfirmDeleteButton from "@/components/ConfirmDeleteButton";
import FabLink from "@/components/FabLink";

export const dynamic = "force-dynamic";

export default async function ScenarioDetailPage({ params }: { params: { slug: string } }) {
  const scenario = await getScenarioBySlug(params.slug);
  if (!scenario) notFound();

  const posts = await getPosts("scenario", scenario._id);

  return (
    <div>
      <div className="border-b-2 border-ink bg-gradient-to-br from-nightPurple to-ink2 py-16 text-white">
        <div className="mx-auto max-w-5xl px-5">
          <p className="mb-4 text-xs text-white/70">
            <Link href="/archive" className="hover:underline">아카이브</Link> &gt; {scenario.title}
          </p>
          <div className="mb-3 flex items-center gap-3">
            <ScenarioTypeTag type={scenario.type} />
            <ScenarioIcon icon={scenario.icon} size={32} />
          </div>
          <h1 className="font-pixel text-3xl md:text-5xl">
            {scenario.title} {scenario.titleEn ? `(${scenario.titleEn})` : ""}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85">{scenario.summary}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 md:grid-cols-[1fr_280px]">
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="section-title">세션 모험 일지 ({posts.length} Logs)</h2>
              <p className="mt-1 text-sm text-ink2">우리 플레이어와 마스터가 매 세션 종료 후 기록한 아카이브 일지입니다.</p>
            </div>
            <AdminOnly>
              <FabLink href={`/admin/posts/new?refType=scenario&refId=${scenario._id}`}>
                + 새 리뷰 작성
              </FabLink>
            </AdminOnly>
          </div>

          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="pixel-panel border-dashed p-8 text-center text-sm text-ink2">
                아직 작성된 세션 일지가 없습니다.
              </div>
            ) : (
              posts.map((post: any) => (
                <Link
                  key={post._id}
                  href={`/archive/${scenario.slug}/logs/${post._id}`}
                  className="pixel-panel flex gap-4 p-4"
                >
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt=""
                      className="h-24 w-24 shrink-0 rounded-md border-2 border-ink object-cover"
                    />
                  ) : null}
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-ink">{post.title}</h3>
                      <span className="shrink-0 text-xs text-ink2">
                        {new Date(post.createdAt).toLocaleDateString("ko-KR")}
                      </span>
                    </div>
                    {post.author && (
                      <span className="pixel-badge mt-1 bg-cream">작성자: {post.author}</span>
                    )}
                    <p className="mt-2 line-clamp-2 text-sm text-ink2">{stripHtml(post.content)}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <aside className="space-y-5">
          <div className="pixel-panel bg-pastelYellow p-4">
            <h3 className="font-pixel text-sm text-ink">캠페인 메타정보</h3>
            <dl className="mt-3 space-y-2 text-sm text-ink">
              <Row label="진행 레벨 범위" value={scenario.levelRange} />
              <Row label="플레이 타임" value={scenario.playTime} />
              <Row label="던전 마스터" value={scenario.dm} />
            </dl>
          </div>

          {scenario.participants?.length > 0 && (
            <div className="pixel-panel bg-pastelMint p-4">
              <h3 className="font-pixel text-sm text-ink">참여 모험가</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-ink">
                {scenario.participants.map((p: any) => (
                  <li key={p._id}>
                    <Link href={`/characters/${p.slug}`} className="hover:underline">
                      • {p.name} {p.nameEn ? `(${p.nameEn})` : ""}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <AdminOnly>
            <div className="flex gap-2">
              <Link href={`/admin/scenarios/${scenario._id}/edit`} className="pixel-btn-sm">
                시나리오 수정
              </Link>
              <ConfirmDeleteButton
                url={`/api/scenarios/${scenario._id}`}
                confirmText="이 시나리오와 관련 일지를 모두 삭제하시겠습니까?"
              />
            </div>
          </AdminOnly>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink/70">{label}</dt>
      <dd className="font-semibold">{value || "-"}</dd>
    </div>
  );
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
}
