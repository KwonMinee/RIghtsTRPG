import Link from "next/link";
import { getScenarios, getPostCounts } from "@/lib/data";
import { ScenarioIcon, ScenarioTypeTag } from "@/components/ScenarioBadge";
import AdminOnly from "@/components/AdminOnly";
import ArchiveFilter from "./ArchiveFilter";
import type { Scenario } from "@/types";

export const dynamic = "force-dynamic";

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: { type?: string };
}) {
  const type = searchParams.type === "long" || searchParams.type === "short" ? searchParams.type : undefined;
  const [scenarios, counts] = await Promise.all([getScenarios(type), getPostCounts("scenario")]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-8 text-center">
        <h1 className="section-title">📖 시나리오 아카이브 📖</h1>
        <p className="mt-2 text-sm text-ink2">모험했던 역사적인 캠페인들과 시나리오 룰 기록서</p>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <ArchiveFilter current={type} />
        <AdminOnly>
          <Link href="/admin/scenarios/new" className="pixel-btn-sm">
            + 새 시나리오 추가
          </Link>
        </AdminOnly>
      </div>

      {scenarios.length === 0 ? (
        <div className="pixel-panel border-dashed p-10 text-center text-sm text-ink2">
          아직 등록된 시나리오가 없습니다.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {scenarios.map((s: Scenario) => (
            <Link key={s._id} href={`/archive/${s.slug}`} className="pixel-panel overflow-hidden">
              <div className="flex h-40 items-center justify-center border-b-2 border-ink bg-gradient-to-br from-nightPurple to-ink2">
                <ScenarioIcon icon={s.icon} size={64} className="opacity-90" />
              </div>
              <div className="flex items-center justify-between p-5">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <ScenarioTypeTag type={s.type} />
                    <h3 className="font-pixel text-base text-ink">
                      {s.title} {s.titleEn ? `(${s.titleEn})` : ""}
                    </h3>
                  </div>
                  <p className="text-xs text-ink2">
                    기록 일지 {counts[s._id] || 0}개 존재함
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-ink">입장하기 →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
