import Link from "next/link";
import { notFound } from "next/navigation";
import { getCharacterBySlug, getPosts } from "@/lib/data";
import AdminOnly from "@/components/AdminOnly";
import ConfirmDeleteButton from "@/components/ConfirmDeleteButton";
import FabLink from "@/components/FabLink";

export const dynamic = "force-dynamic";

export default async function CharacterDetailPage({ params }: { params: { slug: string } }) {
  const character = await getCharacterBySlug(params.slug);
  if (!character) notFound();

  const posts = await getPosts("character", character._id);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="pixel-panel flex flex-col gap-6 p-6 md:flex-row">
        <div className="w-full shrink-0 overflow-hidden rounded-md border-2 border-ink md:w-64">
          {character.image ? (
            <img src={character.image} alt={character.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-64 w-full items-center justify-center bg-lilac/40 text-sm text-ink2">
              이미지 없음
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 border-t-2 border-ink bg-cream p-3">
            <div className="pixel-badge justify-center bg-pastelYellow">LEVEL {String(character.level).padStart(2, "0")}</div>
            <div className="pixel-badge justify-center bg-pastelPink">HP {character.hp}/{character.maxHp}</div>
          </div>
        </div>

        <div className="flex-1">
          <h1 className="font-pixel text-2xl text-ink">
            {character.name} {character.nameEn ? `(${character.nameEn})` : ""}{" "}
            <span className="text-lg text-ink2">{character.title}</span>
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {character.race && <span className="pixel-badge">{character.race}</span>}
            {character.className && <span className="pixel-badge">{character.className}</span>}
            {character.alignment && <span className="pixel-badge">{character.alignment}</span>}
          </div>

          <h2 className="mt-5 font-pixel text-sm text-ink">배경 스토리 (BACKGROUND)</h2>
          <div className="mt-2 whitespace-pre-line rounded-md border-2 border-ink bg-cream p-4 text-sm leading-relaxed text-ink/90">
            {character.background || "아직 작성된 배경 스토리가 없습니다."}
          </div>

          <AdminOnly>
            <div className="mt-4 flex gap-2">
              <Link href={`/admin/characters/${character._id}/edit`} className="pixel-btn-sm">
                캐릭터 정보 수정
              </Link>
              <ConfirmDeleteButton
                url={`/api/characters/${character._id}`}
                confirmText="이 캐릭터와 관련 일지를 모두 삭제하시겠습니까?"
              />
            </div>
          </AdminOnly>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">{character.name}의 모험 일지 ({character.name}&apos;s Logs)</h2>
        <AdminOnly>
          <FabLink href={`/admin/posts/new?refType=character&refId=${character._id}`}>
            + 새 글 작성
          </FabLink>
        </AdminOnly>
      </div>

      <div className="mt-4 space-y-4">
        {posts.length === 0 ? (
          <div className="pixel-panel border-dashed p-8 text-center text-sm text-ink2">
            아직 작성된 일지가 없습니다.
          </div>
        ) : (
          posts.map((post: any) => (
            <Link
              key={post._id}
              href={`/characters/${character.slug}/logs/${post._id}`}
              className="pixel-panel flex items-center justify-between gap-4 p-5"
            >
              <div>
                <h3 className="font-semibold text-ink">{post.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-ink2">{stripHtml(post.content)}</p>
              </div>
              <span className="shrink-0 text-xs text-ink2">
                {new Date(post.createdAt).toLocaleDateString("ko-KR")}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140);
}
