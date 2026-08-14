"use client";

import { useEffect, useState } from "react";
import PostForm from "../../PostForm";

export default function EditPostPage({ params }: { params: { id: string } }) {
  const [post, setPost] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/posts/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.post) setPost(d.post);
        else setNotFound(true);
      });
  }, [params.id]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="section-title mb-6">모험 일지 수정</h1>
      {notFound && <p className="text-sm text-red-600">게시글을 찾을 수 없습니다.</p>}
      {post && <PostForm id={post._id} refType={post.refType} refId={post.refId} initial={post} />}
    </div>
  );
}
