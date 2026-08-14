"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/lib/useAdmin";
import type { GuestbookEntry } from "@/types";

type GuestbookPage = {
  entries: GuestbookEntry[];
  page: number;
  totalPages: number;
  total: number;
};

export default function GuestbookClient({ initialData }: { initialData: GuestbookPage }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAdmin } = useAdmin();

  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!nickname.trim() || !password.trim() || !message.trim()) {
      setError("닉네임, 비밀번호, 내용을 모두 입력해주세요.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, password, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "작성 중 오류가 발생했습니다.");
        return;
      }
      setNickname("");
      setPassword("");
      setMessage("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    let password: string | null = "";
    if (!isAdmin) {
      password = window.prompt("삭제 비밀번호를 입력하세요");
      if (password === null) return;
    } else if (!window.confirm("이 메시지를 삭제하시겠습니까?")) {
      return;
    }

    const res = await fetch(`/api/guestbook/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(data.error || "삭제에 실패했습니다.");
      return;
    }
    router.refresh();
  }

  function goToPage(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(p));
    router.push(`/guestbook?${params.toString()}`);
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="pixel-panel p-6">
        <h2 className="font-pixel text-lg text-ink">모험가들에게 편지 남기기</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">닉네임 (Nickname)</label>
            <input
              className="pixel-input"
              placeholder="여행중인 모험가"
              value={nickname}
              maxLength={30}
              onChange={(e) => setNickname(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">삭제 비밀번호 (Password)</label>
            <input
              type="password"
              className="pixel-input"
              placeholder="****"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-xs font-semibold text-ink">내용 (Message)</label>
          <textarea
            className="pixel-input min-h-[100px]"
            placeholder="따뜻하고 매혹적인 아카이브네요! 주사위가 늘 행운을 전하기를 빕니다."
            value={message}
            maxLength={500}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={submitting} className="pixel-btn-pink mt-4">
          {submitting ? "전송중..." : "편지함에 넣기 (SUBMIT)"}
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {initialData.entries.length === 0 ? (
          <div className="pixel-panel border-dashed p-8 text-center text-sm text-ink2">
            아직 방명록이 없습니다. 첫 메시지를 남겨보세요!
          </div>
        ) : (
          initialData.entries.map((entry) => (
            <div key={entry._id} className="pixel-panel flex items-start justify-between gap-4 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pastelMint font-pixel text-sm">
                  {entry.nickname.slice(0, 1)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-sm text-ink">{entry.nickname}</span>
                    <span className="text-xs text-ink2">
                      {new Date(entry.createdAt).toLocaleString("ko-KR")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink">{entry.message}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(entry._id)} className="pixel-btn-sm shrink-0">
                삭제
              </button>
            </div>
          ))
        )}
      </div>

      {initialData.totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: initialData.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => goToPage(p)}
              className={`h-9 w-9 rounded-md border-2 border-ink font-pixel text-sm ${
                p === initialData.page ? "bg-ink text-cream" : "bg-white text-ink"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
