import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Post from "@/lib/models/Post";
import { getCharacterBySlug } from "@/lib/data";
import PostDetailView from "@/components/PostDetailView";

export const dynamic = "force-dynamic";

export default async function CharacterLogDetailPage({
  params,
}: {
  params: { slug: string; id: string };
}) {
  const character = await getCharacterBySlug(params.slug);
  if (!character) notFound();

  await connectDB();
  const post = await Post.findOne({ _id: params.id, refType: "character", refId: character._id }).lean();
  if (!post) notFound();

  return (
    <PostDetailView
      post={JSON.parse(JSON.stringify(post))}
      backHref={`/characters/${character.slug}`}
      backLabel={`${character.name}의 캐릭터 페이지로 돌아가기`}
    />
  );
}
