"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ConfirmDeleteButton({
  url,
  label = "삭제",
  confirmText = "정말 삭제하시겠습니까?",
  onDone,
  className = "pixel-btn-sm bg-white text-red-600 border-red-400",
}: {
  url: string;
  label?: string;
  confirmText?: string;
  onDone?: () => void;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (!window.confirm(confirmText)) return;
    setBusy(true);
    try {
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "삭제에 실패했습니다.");
        return;
      }
      if (onDone) {
        onDone();
      } else {
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={handleDelete} disabled={busy} className={className}>
      {busy ? "삭제중..." : label}
    </button>
  );
}
