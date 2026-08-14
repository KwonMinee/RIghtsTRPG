import Link from "next/link";
import { getGoods } from "@/lib/data";
import AdminOnly from "@/components/AdminOnly";
import ConfirmDeleteButton from "@/components/ConfirmDeleteButton";
import FabLink from "@/components/FabLink";

export const dynamic = "force-dynamic";

export default async function GoodsPage() {
  const goods = await getGoods();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-8 text-center">
        <h1 className="section-title">⊗ 굿즈 자랑 및 보관소 ⊗</h1>
        <p className="mt-2 text-sm text-ink2">우리가 사랑해 마지않는 던전 앤 드래곤 소장품과 커스텀 굿즈 갤러리</p>
      </div>

      <div className="pixel-panel mb-8 bg-pastelYellow p-4 text-sm text-ink">
        ⚠ 판매용이 아닙니다! 모험가들이 소장용으로 아끼고 소중하게 기록 중인 굿즈 아카이빙 페이지입니다.
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title text-xl">우리의 마법 아이템 콜렉션</h2>
        <AdminOnly>
          <FabLink href="/admin/goods/new">+ 굿즈 등록</FabLink>
        </AdminOnly>
      </div>

      {goods.length === 0 ? (
        <div className="pixel-panel border-dashed p-10 text-center text-sm text-ink2">
          아직 등록된 굿즈가 없습니다.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {goods.map((g: any) => (
            <div key={g._id} className="pixel-panel overflow-hidden">
              <div className="aspect-[16/10] w-full bg-lilac/30">
                {g.image ? (
                  <img src={g.image} alt={g.title} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="p-5">
                <span className="pixel-badge bg-cream">{g.category}</span>
                <h3 className="mt-2 font-pixel text-base text-ink">{g.title}</h3>
                <p className="mt-1 text-sm text-ink2">{g.description}</p>
                <AdminOnly>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/admin/goods/${g._id}/edit`} className="pixel-btn-sm">
                      수정
                    </Link>
                    <ConfirmDeleteButton url={`/api/goods/${g._id}`} confirmText="이 굿즈를 삭제하시겠습니까?" />
                  </div>
                </AdminOnly>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
