"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/RichTextEditor";
import type { Post } from "@/types";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PostForm({
  id,
  refType,
  refId,
  initial,
}: {
  id?: string;
  refType: "scenario" | "character";
  refId: string;
  initial?: Partial<Post>;
}) {
  const router = useRouter();
  const [parentLabel, setParentLabel] = useState("");
  const [title, setTitle] = useState(initial?.title || "");
  const [author, setAuthor] = useState(initial?.author || "");
  const [content, setContent] = useState(initial?.content || "");
  const [coverImage, setCoverImage] = useState(initial?.coverImage || "");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(initial?.tags || []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [backHref, setBackHref] = useState("/admin/dashboard");

  useEffect(() => {
    if (!refId) return;
    const url = refType === "scenario" ? `/api/scenarios/${refId}` : `/api/characters/${refId}`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (refType === "scenario" && d.scenario) {
          setParentLabel(`${d.scenario.title} (시나리오)`);
          setBackHref(`/archive/${d.scenario.slug}`);
        } else if (refType === "character" && d.character) {
          setParentLabel(`${d.character.name} (캐릭터)`);
          setBackHref(`/characters/${d.character.slug}`);
        }
      });
  }, [refType, refId]);

  async function handleCoverImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImage(await readFileAsDataUrl(file));
  }

  function addTag() {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  }

  function removeTag(t: string) {
    setTags(tags.filter((tag) => tag !== t));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("제목을 입력해주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const url = id ? `/api/posts/${id}` : "/api/posts";
      const method = id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refType, refId, title, author, content, coverImage, tags }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "저장 중 오류가 발생했습니다.");
        return;
      }
      router.push(backHref);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="pixel-panel space-y-4 p-6">
      <div className="flex items-center justify-between">
        <span className="pixel-badge bg-cream">카테고리: {parentLabel || "불러오는 중..."}</span>
      </div>

      <Field label="제목">
        <input
          className="pixel-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="세션 15: 성 라벤로프트 탑으로의 가파른 등반"
          required
        />
      </Field>

      <Field label="작성자">
        <input
          className="pixel-input"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="DM 라우 / 아로스 등"
        />
      </Field>

      <Field label="본문">
        <RichTextEditor value={content} onChange={setContent} />
      </Field>

      <Field label="대표 이미지 (목록에 썸네일로 표시됩니다)">
        <input type="file" accept="image/*" onChange={handleCoverImage} className="text-sm" />
        {coverImage && (
          <img src={coverImage} alt="미리보기" className="mt-2 h-28 w-28 rounded-md border-2 border-ink object-cover" />
        )}
      </Field>

      <Field label="태그 입력">
        <div className="flex flex-wrap items-center gap-2 rounded-md border-2 border-ink bg-creamDark p-2">
          {tags.map((t) => (
            <span key={t} className="pixel-badge bg-white">
              #{t}
              <button type="button" onClick={() => removeTag(t)} className="ml-1 text-red-500">
                ×
              </button>
            </span>
          ))}
          <input
            className="min-w-[120px] flex-1 bg-transparent px-1 text-sm outline-none"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="태그 추가 후 Enter"
          />
        </div>
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="pixel-btn">
          {busy ? "발행중..." : "발행하기 (Publish)"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}
