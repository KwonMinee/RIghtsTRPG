import { getGuestbookPage } from "@/lib/data";
import GuestbookClient from "./GuestbookClient";

export const dynamic = "force-dynamic";

export default async function GuestbookPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const data = await getGuestbookPage(page, 5);

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <div className="mb-8 text-center">
        <h1 className="section-title">✉ 방명록 ✉</h1>
        <p className="mt-2 text-sm text-ink2">우리 여정의 자취를 보러 오신 분들이 편지를 전하는 마법 우체통</p>
      </div>

      <GuestbookClient initialData={data} />
    </div>
  );
}
