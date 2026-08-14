import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Post from "@/lib/models/Post";
import { getScenarioBySlug } from "@/lib/data";
import PostDetailView from "@/components/PostDetailView";

export const dynamic = "force-dynamic";

export default async function ScenarioLogDetailPage({
  params,
}: {
  params: { slug: string; id: string };
}) {
  const scenario = await getScenarioBySlug(params.slug);
  if (!scenario) notFound();

  await connectDB();
  const post = await Post.findOne({ _id: params.id, refType: "scenario", refId: scenario._id }).lean();
  if (!post) notFound();

  return (
    <PostDetailView
      post={JSON.parse(JSON.stringify(post))}
      backHref={`/archive/${scenario.slug}`}
      backLabel={`${scenario.title} 아카이브로 돌아가기`}
    />
  );
}
