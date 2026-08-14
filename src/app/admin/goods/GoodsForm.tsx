"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { GoodsItem } from "@/types";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function GoodsForm({ id, initial }: { id?: string; initial?: Partial<GoodsItem> }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || "");
  const [category, setCategory] = useState(initial?.category || "다이스");
  const [description, setDescription] = useState(initial?.description || "");
  const [image, setImage] = useState(initial?.image || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(await readFileAsDataUrl(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("굿즈 이름을 입력해주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const url = id ? `/api/goods/${id}` : "/api/goods";
      const method = id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, description, image }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "저장 중 오류가 발생했습니다.");
        return;
      }
      router.push("/goods");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="pixel-panel space-y-4 p-6">
      <Field label="굿즈 이름">
        <input className="pixel-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </Field>
      <Field label="카테고리">
        <input className="pixel-input" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="다이스 / 피규어 / 저널 / 인테리어" />
      </Field>
      <Field label="사진">
        <input type="file" accept="image/*" onChange={handleImage} className="text-sm" />
        {image && <img src={image} alt="미리보기" className="mt-2 h-40 w-full max-w-xs rounded-md border-2 border-ink object-cover" />}
      </Field>
      <Field label="설명">
        <textarea className="pixel-input min-h-[100px]" value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={busy} className="pixel-btn">
        {busy ? "저장중..." : id ? "굿즈 수정 저장" : "굿즈 등록"}
      </button>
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
