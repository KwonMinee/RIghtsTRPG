"use client";

import { useEffect, useState } from "react";
import GoodsForm from "../../GoodsForm";

export default function EditGoodsPage({ params }: { params: { id: string } }) {
  const [item, setItem] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/goods/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.item) setItem(d.item);
        else setNotFound(true);
      });
  }, [params.id]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="section-title mb-6">굿즈 수정</h1>
      {notFound && <p className="text-sm text-red-600">굿즈를 찾을 수 없습니다.</p>}
      {item && <GoodsForm id={item._id} initial={item} />}
    </div>
  );
}
