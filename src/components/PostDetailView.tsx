import Link from "next/link";
import PostContent from "@/components/PostContent";
import AdminOnly from "@/components/AdminOnly";
import ConfirmDeleteButton from "@/components/ConfirmDeleteButton";

export default function PostDetailView({
  post,
  backHref,
  backLabel,
}: {
  post: any;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <Link href={backHref} className="text-xs text-ink2 hover:underline">
        ← {backLabel}
      </Link>

      <div className="pixel-panel mt-4 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          {post.tags?.map((tag: string) => (
            <span key={tag} className="pixel-badge bg-cream">#{tag}</span>
          ))}
        </div>
        <h1 className="mt-2 font-pixel text-2xl text-ink md:text-3xl">{post.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink2">
          {post.author && <span>작성자: {post.author}</span>}
          <span>{new Date(post.createdAt).toLocaleString("ko-KR")}</span>
        </div>

        <div className="mt-6 border-t-2 border-dashed border-lavender pt-6">
          <PostContent html={post.content} />
        </div>

        <AdminOnly>
          <div className="mt-8 flex gap-2 border-t-2 border-ink pt-4">
            <Link href={`/admin/posts/${post._id}/edit`} className="pixel-btn-sm">
              수정
            </Link>
            <ConfirmDeleteButton url={`/api/posts/${post._id}`} confirmText="이 일지를 삭제하시겠습니까?" />
          </div>
        </AdminOnly>
      </div>
    </div>
  );
}
