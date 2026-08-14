"use client";

import { useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/lib/useAdmin";

export default function SettingsClient() {
  const { admin, loading } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!admin) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (newPassword.length < 4) {
      setError("새 비밀번호는 4자 이상이어야 합니다.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("새 비밀번호가 서로 일치하지 않습니다.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "비밀번호 변경 중 오류가 발생했습니다.");
        return;
      }
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-10">
      <p className="mb-4 text-xs text-ink2">
        <Link href="/admin/dashboard" className="hover:underline">← 관리자 대시보드로 돌아가기</Link>
      </p>
      <h1 className="section-title mb-2">계정 설정</h1>
      <p className="mb-6 text-sm text-ink2">{admin.name} ({admin.email})</p>

      <form onSubmit={handleSubmit} className="pixel-panel space-y-4 p-6">
        <h2 className="font-pixel text-sm text-ink">비밀번호 변경</h2>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink">현재 비밀번호</span>
          <input
            type="password"
            className="pixel-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink">새 비밀번호</span>
          <input
            type="password"
            className="pixel-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink">새 비밀번호 확인</span>
          <input
            type="password"
            className="pixel-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-700">비밀번호가 변경되었습니다.</p>}

        <button type="submit" disabled={busy} className="pixel-btn">
          {busy ? "변경중..." : "비밀번호 변경"}
        </button>
      </form>
    </div>
  );
}
