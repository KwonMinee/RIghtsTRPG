"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/lib/useAdmin";

type Row = {
  id: string;
  type: "캐릭터" | "시나리오" | "게시글" | "굿즈";
  title: string;
  createdAt: string;
  editHref: string;
  deleteUrl: string;
};

const TABS = [
  { key: "all", label: "전체" },
  { key: "캐릭터", label: "캐릭터 관리" },
  { key: "게시글", label: "게시글 관리" },
  { key: "시나리오", label: "시나리오 관리" },
  { key: "굿즈", label: "굿즈 관리" },
  { key: "방명록", label: "방명록 관리" },
] as const;

const TYPE_BADGE: Record<string, string> = {
  캐릭터: "bg-pastelYellow",
  시나리오: "bg-pastelPink",
  굿즈: "bg-pastelMint",
  게시글: "bg-lilac",
};

export default function DashboardClient() {
  const router = useRouter();
  const { admin, loading } = useAdmin();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [rows, setRows] = useState<Row[]>([]);
  const [guestbook, setGuestbook] = useState<any[]>([]);
  const [guestbookTotal, setGuestbookTotal] = useState(0);
  const [counts, setCounts] = useState({ characters: 0, scenarios: 0, goods: 0, posts: 0 });
  const [legacyCount, setLegacyCount] = useState(0);
  const [purging, setPurging] = useState(false);
  const [busy, setBusy] = useState(true);

  const loadData = useCallback(async () => {
    setBusy(true);
    const [charsRes, scenRes, goodsRes, postsRes, gbRes] = await Promise.all([
      fetch("/api/characters").then((r) => r.json()),
      fetch("/api/scenarios").then((r) => r.json()),
      fetch("/api/goods").then((r) => r.json()),
      fetch("/api/posts").then((r) => r.json()),
      fetch("/api/guestbook?page=1").then((r) => r.json()),
    ]);

    const merged: Row[] = [
      ...charsRes.characters.map((c: any) => ({
        id: c._id,
        type: "캐릭터" as const,
        title: `${c.name}${c.className ? ` (${c.className})` : ""}`,
        createdAt: c.createdAt,
        editHref: `/admin/characters/${c._id}/edit`,
        deleteUrl: `/api/characters/${c._id}`,
      })),
      ...scenRes.scenarios.map((s: any) => ({
        id: s._id,
        type: "시나리오" as const,
        title: s.title,
        createdAt: s.createdAt,
        editHref: `/admin/scenarios/${s._id}/edit`,
        deleteUrl: `/api/scenarios/${s._id}`,
      })),
      ...goodsRes.goods.map((g: any) => ({
        id: g._id,
        type: "굿즈" as const,
        title: g.title,
        createdAt: g.createdAt,
        editHref: `/admin/goods/${g._id}/edit`,
        deleteUrl: `/api/goods/${g._id}`,
      })),
      ...postsRes.posts.map((p: any) => ({
        id: p._id,
        type: "게시글" as const,
        title: p.title,
        createdAt: p.createdAt,
        editHref: `/admin/posts/${p._id}/edit`,
        deleteUrl: `/api/posts/${p._id}`,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setRows(merged);
    setGuestbook(gbRes.entries || []);
    setGuestbookTotal(gbRes.total || 0);
    setCounts({
      characters: charsRes.characters.length,
      scenarios: scenRes.scenarios.length,
      goods: goodsRes.goods.length,
      posts: postsRes.posts.length,
    });
    setLegacyCount(charsRes.characters.filter((c: any) => !c.slug).length);
    setBusy(false);
  }, []);

  async function handlePurgeLegacy() {
    if (
      !window.confirm(
        `slug가 없는 예전 데이터 ${legacyCount}개를 삭제합니다 (샤로츠/다렉/아로스처럼 정상적으로 만들어진 캐릭터는 건드리지 않습니다). 계속할까요?`
      )
    )
      return;
    setPurging(true);
    try {
      const res = await fetch("/api/characters/purge-legacy", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || "삭제에 실패했습니다.");
        return;
      }
      alert(`완료: 캐릭터 ${data.deletedCount}개, 관련 일지 ${data.deletedPosts}개 삭제했습니다.`);
      loadData();
    } finally {
      setPurging(false);
    }
  }

  useEffect(() => {
    if (!loading && admin) loadData();
  }, [loading, admin, loadData]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleDelete(row: Row) {
    if (!window.confirm(`"${row.title}" 항목을 삭제하시겠습니까?`)) return;
    const res = await fetch(row.deleteUrl, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "삭제에 실패했습니다.");
      return;
    }
    loadData();
  }

  async function handleGuestbookDelete(id: string) {
    if (!window.confirm("이 방명록 메시지를 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/guestbook/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (!res.ok) {
      alert("삭제에 실패했습니다.");
      return;
    }
    loadData();
  }

  if (loading) return null;
  if (!admin) return null;

  const visibleRows = tab === "all" || tab === "방명록" ? rows : rows.filter((r) => r.type === tab);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">관리자 대시보드 (Rights Control)</h1>
          <p className="mt-1 text-sm text-ink2">Rights&apos; TRPG 아카이빙 콘텐츠를 신속하게 관리하는 도구입니다.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="pixel-badge bg-cream">{admin.name} ({admin.email})</span>
          <Link href="/admin/settings" className="pixel-btn-sm">
            비밀번호 변경
          </Link>
          <button onClick={handleLogout} className="pixel-btn-sm">
            로그아웃
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <nav className="pixel-panel hidden h-fit p-4 md:block">
          <h2 className="mb-3 font-pixel text-sm text-ink">관리 메뉴</h2>
          <ul className="space-y-1">
            {TABS.map((t) => (
              <li key={t.key}>
                <button
                  onClick={() => setTab(t.key)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                    tab === t.key ? "bg-pastelYellow font-semibold" : "hover:bg-cream"
                  }`}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t-2 border-ink pt-4">
            <Link href="/admin/characters/new" className="pixel-btn-sm block text-center">+ 캐릭터</Link>
            <Link href="/admin/scenarios/new" className="pixel-btn-sm block text-center">+ 시나리오</Link>
            <Link href="/admin/goods/new" className="pixel-btn-sm block text-center">+ 굿즈</Link>
          </div>
        </nav>

        <div>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="전체 모험 로그" value={counts.posts} color="bg-pastelYellow" />
            <StatCard label="활성 영웅 프로필" value={counts.characters} color="bg-pastelPink" />
            <StatCard label="보관중인 굿즈" value={counts.goods} color="bg-pastelMint" />
            <StatCard label="방명록 메시지" value={guestbookTotal} color="bg-skyblue" />
          </div>

          {legacyCount > 0 && (
            <div className="pixel-panel mb-6 flex flex-wrap items-center justify-between gap-3 border-red-300 bg-red-50 p-4">
              <p className="text-sm text-ink">
                이 앱 형식이 아닌 예전 캐릭터 데이터 <strong>{legacyCount}개</strong>가 발견됐습니다
                (샤로츠/다렉/아로스와는 무관 — 안전하게 지울 수 있습니다).
              </p>
              <button onClick={handlePurgeLegacy} disabled={purging} className="pixel-btn-sm shrink-0 text-red-600">
                {purging ? "삭제중..." : `예전 데이터 ${legacyCount}개 한번에 삭제`}
              </button>
            </div>
          )}

          {/* Mobile tab pills (desktop uses the sidebar instead) */}
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`shrink-0 rounded-md border-2 border-ink px-3 py-1.5 font-pixel text-xs ${
                  tab === t.key ? "bg-pastelYellow" : "bg-white text-ink2"
                }`}
              >
                {t.label.replace(" 관리", "")}
              </button>
            ))}
          </div>

          {tab === "방명록" ? (
            <div className="pixel-panel p-5">
              <h2 className="mb-4 font-pixel text-base text-ink">최근 방명록</h2>
              <div className="space-y-3">
                {guestbook.length === 0 && (
                  <p className="text-sm text-ink2">방명록 메시지가 없습니다.</p>
                )}
                {guestbook.map((g: any) => (
                  <div key={g._id} className="flex items-center justify-between gap-3 border-b border-ink/10 pb-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{g.nickname}</p>
                      <p className="text-sm text-ink2">{g.message}</p>
                    </div>
                    <button onClick={() => handleGuestbookDelete(g._id)} className="pixel-btn-sm shrink-0">
                      삭제
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="pixel-panel overflow-x-auto p-5">
              <h2 className="mb-4 font-pixel text-base text-ink">등록된 콘텐츠 관리</h2>
              {busy ? (
                <p className="text-sm text-ink2">불러오는 중...</p>
              ) : visibleRows.length === 0 ? (
                <p className="text-sm text-ink2">등록된 콘텐츠가 없습니다.</p>
              ) : (
                <>
                  {/* Desktop: table */}
                  <table className="hidden w-full min-w-[500px] text-sm md:table">
                    <thead>
                      <tr className="border-b-2 border-ink text-left text-xs text-ink2">
                        <th className="py-2">구분</th>
                        <th className="py-2">제목</th>
                        <th className="py-2">등록 날짜</th>
                        <th className="py-2 text-right">작업</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.map((row) => (
                        <tr key={`${row.type}-${row.id}`} className="border-b border-ink/10">
                          <td className="py-3">
                            <span className={`pixel-badge ${TYPE_BADGE[row.type]}`}>{row.type}</span>
                          </td>
                          <td className="py-3">{row.title}</td>
                          <td className="py-3 text-ink2">{new Date(row.createdAt).toLocaleDateString("ko-KR")}</td>
                          <td className="py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <Link href={row.editHref} className="pixel-btn-sm">수정</Link>
                              <button onClick={() => handleDelete(row)} className="pixel-btn-sm text-red-600">삭제</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Mobile: stacked cards */}
                  <div className="space-y-3 md:hidden">
                    {visibleRows.map((row) => (
                      <div key={`${row.type}-${row.id}`} className="pixel-panel p-4">
                        <div className="flex items-center justify-between">
                          <span className={`pixel-badge ${TYPE_BADGE[row.type]}`}>{row.type}</span>
                          <span className="text-xs text-ink2">{new Date(row.createdAt).toLocaleDateString("ko-KR")}</span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-ink">{row.title}</p>
                        <div className="mt-3 flex gap-2">
                          <Link href={row.editHref} className="pixel-btn-sm">수정</Link>
                          <button onClick={() => handleDelete(row)} className="pixel-btn-sm text-red-600">삭제</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile quick-add shortcuts (sidebar equivalent) */}
      <div className="mt-6 flex gap-2 md:hidden">
        <Link href="/admin/characters/new" className="pixel-btn-sm flex-1 text-center">+ 캐릭터</Link>
        <Link href="/admin/scenarios/new" className="pixel-btn-sm flex-1 text-center">+ 시나리오</Link>
        <Link href="/admin/goods/new" className="pixel-btn-sm flex-1 text-center">+ 굿즈</Link>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`pixel-panel p-4 ${color}`}>
      <p className="text-xs font-semibold text-ink/80">{label}</p>
      <p className="mt-1 font-pixel text-2xl text-ink md:text-3xl">{value}개</p>
    </div>
  );
}
