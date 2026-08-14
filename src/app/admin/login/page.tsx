import LoginForm from "./LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-nightPurple2 to-nightPurple py-16 text-white">
      <div className="mx-auto max-w-md px-5">
        <p className="mb-8 text-center text-sm text-white/70">
          <a href="/" className="hover:underline">← 모험 아카이브 홈으로 돌아가기</a>
        </p>
        <LoginForm />
        <p className="mt-8 text-center text-xs text-white/40">
          Rights&apos; TRPG 관리 페이지 · 주사위 신들의 냉혹한 모니터링이 작동 중입니다.
        </p>
      </div>
    </div>
  );
}
