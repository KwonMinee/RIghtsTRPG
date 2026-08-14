"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Character } from "@/types";

const CARD_COLORS = ["yellow", "pink", "mint"] as const;

// Characters don't ask the admin to pick a card color — it's derived from
// the name so it stays stable across edits but still varies per character.
function autoCardColor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return CARD_COLORS[hash % CARD_COLORS.length];
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function CharacterForm({ id, initial }: { id?: string; initial?: Partial<Character> }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initial?.name || "",
    race: initial?.race || "",
    className: initial?.className || "",
    alignment: initial?.alignment || "",
    background: initial?.background || "",
  });
  const [image, setImage] = useState(initial?.image || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(await readFileAsDataUrl(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("캐릭터 이름을 입력해주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const url = id ? `/api/characters/${id}` : "/api/characters";
      const method = id ? "PATCH" : "POST";
      const cardColor = initial?.cardColor || autoCardColor(form.name);
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image, cardColor }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "저장 중 오류가 발생했습니다.");
        return;
      }
      const slug = data.character?.slug;
      router.push(slug ? `/characters/${slug}` : "/admin/dashboard");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="pixel-panel space-y-4 p-6">
      <Field label="이름">
        <input
          className="pixel-input"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="샤로츠"
          required
        />
      </Field>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="종족">
          <input className="pixel-input" value={form.race} onChange={(e) => update("race", e.target.value)} placeholder="드워프" />
        </Field>
        <Field label="클래스">
          <input className="pixel-input" value={form.className} onChange={(e) => update("className", e.target.value)} placeholder="바바리안" />
        </Field>
        <Field label="성향">
          <input className="pixel-input" value={form.alignment} onChange={(e) => update("alignment", e.target.value)} placeholder="질서 중립" />
        </Field>
      </div>

      <Field label="캐릭터 이미지">
        <input type="file" accept="image/*" onChange={handleImage} className="text-sm" />
        {image && <img src={image} alt="미리보기" className="mt-2 h-32 w-32 rounded-md border-2 border-ink object-cover" />}
      </Field>

      <Field label="배경 스토리">
        <textarea
          className="pixel-input min-h-[140px]"
          value={form.background}
          onChange={(e) => update("background", e.target.value)}
          placeholder="캐릭터의 배경 이야기를 자유롭게 작성해주세요."
        />
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={busy} className="pixel-btn">
        {busy ? "저장중..." : id ? "캐릭터 수정 저장" : "캐릭터 추가"}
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
