"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { email, password, remember }
          : { email, password, name, inviteCode };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "요청 처리 중 오류가 발생했습니다.");
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-pixel border-2 border-ink bg-white p-6 text-ink shadow-pixel-lg">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-md border-2 border-ink py-2 font-pixel text-sm ${
            mode === "login" ? "bg-pastelYellow" : "bg-lilac/30 text-ink2"
          }`}
        >
          관리자 로그인
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-md border-2 border-ink py-2 font-pixel text-sm ${
            mode === "register" ? "bg-pastelYellow" : "bg-lilac/30 text-ink2"
          }`}
        >
          초대 회원가입
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">관리자 이메일 주소</label>
          <input
            type="email"
            required
            className="pixel-input"
            placeholder="admin@rightstrpg.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {mode === "register" && (
          <div>
            <label className="mb-1 block text-xs font-semibold">이름 (표시명)</label>
            <input
              className="pixel-input"
              placeholder="DM 라우"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold">비밀번호 (Secret Key)</label>
          <input
            type="password"
            required
            className="pixel-input"
            placeholder="••••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {mode === "register" && (
          <div>
            <label className="mb-1 block text-xs font-semibold">길드 마스터 초대 코드 (회원가입 전용)</label>
            <input
              className="pixel-input"
              placeholder="STARDEW-DM-LOG-KEY-..."
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
            />
          </div>
        )}

        {mode === "login" && (
          <label className="flex items-center gap-2 text-xs text-ink2">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-2 border-ink accent-pastelYellow"
            />
            로그인 세션 유지
          </label>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={busy} className="pixel-btn-pink w-full">
          {busy ? "처리중..." : mode === "login" ? "길드룸 열쇠 돌리기 (ENTER CRADLE) →" : "길드에 합류하기 →"}
        </button>
      </form>
    </div>
  );
}
