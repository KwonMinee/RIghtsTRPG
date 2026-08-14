"use client";

import Link from "next/link";

const OPTIONS: { value?: string; label: string }[] = [
  { value: undefined, label: "전체" },
  { value: "long", label: "장편 캠페인" },
  { value: "short", label: "단편 시나리오" },
];

export default function ArchiveFilter({ current }: { current?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => {
        const active = current === opt.value;
        const href = opt.value ? `/archive?type=${opt.value}` : "/archive";
        return (
          <Link
            key={opt.label}
            href={href}
            className={`border-2 border-ink rounded-md px-3 py-1.5 font-pixel text-xs ${
              active ? "bg-ink text-cream" : "bg-white text-ink2 hover:bg-cream"
            }`}
          >
            {opt.label}
          </Link>
        );
      })}
    </div>
  );
}
