import PostForm from "../PostForm";

export default function NewPostPage({
  searchParams,
}: {
  searchParams: { refType?: string; refId?: string };
}) {
  const refType = searchParams.refType === "character" ? "character" : "scenario";
  const refId = searchParams.refId || "";

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="section-title mb-6">모험 일지 작성기</h1>
      {!refId ? (
        <p className="pixel-panel p-6 text-sm text-red-600">
          캐릭터 또는 시나리오 페이지에서 &quot;새 글 작성&quot; 버튼을 통해 접근해주세요.
        </p>
      ) : (
        <PostForm refType={refType} refId={refId} />
      )}
    </div>
  );
}
