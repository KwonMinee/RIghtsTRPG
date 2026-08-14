"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Scenario, Character } from "@/types";

const ICONS: { value: Scenario["icon"]; label: string }[] = [
  { value: "skull", label: "해골 (장편 캠페인 추천)" },
  { value: "lightning", label: "번개 (단편 시나리오 추천)" },
  { value: "pickaxe", label: "곡괭이 (광산/탐험 시나리오)" },
  { value: "human", label: "사람 (도시/사교 시나리오)" },
];

export default function ScenarioForm({
  id,
  initial,
}: {
  id?: string;
  initial?: Partial<Scenario> & { participants?: any[] };
}) {
  const router = useRouter();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [form, setForm] = useState({
    title: initial?.title || "",
    titleEn: initial?.titleEn || "",
    type: initial?.type || "long",
    icon: initial?.icon || "skull",
    summary: initial?.summary || "",
    levelRange: initial?.levelRange || "",
    playTime: initial?.playTime || "",
    dm: initial?.dm || "",
  });
  const [participants, setParticipants] = useState<string[]>(
    (initial?.participants || []).map((p: any) => (typeof p === "string" ? p : p._id))
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/characters")
      .then((r) => r.json())
      .then((d) => setCharacters(d.characters || []));
  }, []);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleParticipant(charId: string) {
    setParticipants((prev) =>
      prev.includes(charId) ? prev.filter((p) => p !== charId) : [...prev, charId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("시나리오 제목을 입력해주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const url = id ? `/api/scenarios/${id}` : "/api/scenarios";
      const method = id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, participants }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "저장 중 오류가 발생했습니다.");
        return;
      }
      const slug = data.scenario?.slug;
      router.push(slug ? `/archive/${slug}` : "/admin/dashboard");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="pixel-panel space-y-4 p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="제목 (한글)">
          <input className="pixel-input" value={form.title} onChange={(e) => update("title", e.target.value)} required />
        </Field>
        <Field label="제목 (영문)">
          <input className="pixel-input" value={form.titleEn} onChange={(e) => update("titleEn", e.target.value)} placeholder="Curse of Strahd" />
        </Field>
      </div>

      <Field label="유형">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => update("type", "long")}
            className={`pixel-btn-sm ${form.type === "long" ? "bg-pastelPink" : ""}`}
          >
            장편 캠페인
          </button>
          <button
            type="button"
            onClick={() => update("type", "short")}
            className={`pixel-btn-sm ${form.type === "short" ? "bg-pastelMint" : ""}`}
          >
            단편 시나리오
          </button>
        </div>
      </Field>

      <Field label="대표 아이콘">
        <select className="pixel-input" value={form.icon} onChange={(e) => update("icon", e.target.value as Scenario["icon"])}>
          {ICONS.map((i) => (
            <option key={i.value} value={i.value}>{i.label}</option>
          ))}
        </select>
      </Field>

      <Field label="한 줄 소개">
        <textarea
          className="pixel-input min-h-[90px]"
          value={form.summary}
          onChange={(e) => update("summary", e.target.value)}
          placeholder="어두운 바로비아 안개 장벽 속에 도사리는 공포의 영주에 맞서는 영웅들의 이야기."
        />
      </Field>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="레벨 범위">
          <input className="pixel-input" value={form.levelRange} onChange={(e) => update("levelRange", e.target.value)} placeholder="Lv. 1 - 10" />
        </Field>
        <Field label="플레이 타임">
          <input className="pixel-input" value={form.playTime} onChange={(e) => update("playTime", e.target.value)} placeholder="총 45시간" />
        </Field>
        <Field label="던전 마스터">
          <input className="pixel-input" value={form.dm} onChange={(e) => update("dm", e.target.value)} placeholder="DM 라우" />
        </Field>
      </div>

      <Field label="참여 모험가">
        <div className="flex flex-wrap gap-2">
          {characters.length === 0 && <p className="text-xs text-ink2">등록된 캐릭터가 없습니다.</p>}
          {characters.map((c) => (
            <button
              type="button"
              key={c._id}
              onClick={() => toggleParticipant(c._id)}
              className={`pixel-badge ${participants.includes(c._id) ? "bg-pastelYellow" : "bg-white"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={busy} className="pixel-btn">
        {busy ? "저장중..." : id ? "시나리오 수정 저장" : "시나리오 추가"}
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
