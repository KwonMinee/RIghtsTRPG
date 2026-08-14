"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "HOME", icon: IconHome },
  { href: "/characters", label: "캐릭터", icon: IconUser },
  { href: "/archive", label: "아카이브", icon: IconArchive },
  { href: "/goods", label: "굿즈", icon: IconGift },
  { href: "/guestbook", label: "방명록", icon: IconBook },
];

export default function MobileTabBar() {
  const pathname = usePathname();

  // Hide the bar on the dark admin login screen and inside the admin area,
  // where the desktop-style layouts already work fine full-width.
  if (pathname?.startsWith("/admin")) return null;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-white md:hidden">
      <div className="flex items-stretch justify-around px-1 py-1.5">
        {TABS.map((tab) => {
          const active = isActive(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-md px-1 py-1.5 ${
                active ? "bg-pastelYellow" : ""
              }`}
            >
              <Icon className="h-5 w-5" active={active} />
              <span className={`font-pixel text-[9px] ${active ? "text-ink" : "text-ink2"}`}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

type IconProps = { className?: string; active?: boolean };

function IconHome({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M3 11.5 12 4l9 7.5" stroke="#241B3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 10v9a1 1 0 0 0 1 1H9a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h2.5a1 1 0 0 0 1-1v-9" stroke="#241B3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUser({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="8" r="3.3" stroke="#241B3D" strokeWidth="2" />
      <path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6" stroke="#241B3D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconArchive({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3.5" y="4" width="17" height="4" rx="1" stroke="#241B3D" strokeWidth="2" />
      <path d="M4.5 8v10a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V8" stroke="#241B3D" strokeWidth="2" />
      <path d="M10 12h4" stroke="#241B3D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconGift({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3.5" y="9" width="17" height="11" rx="1" stroke="#241B3D" strokeWidth="2" />
      <path d="M3 9h18v3H3z" stroke="#241B3D" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 9v11" stroke="#241B3D" strokeWidth="2" />
      <path d="M12 9C10.5 5.5 6 5.5 6 8s3 1.5 6 1Z" stroke="#241B3D" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 9c1.5-3.5 6-3.5 6-1s-3 1.5-6 1Z" stroke="#241B3D" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function IconBook({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z" stroke="#241B3D" strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5v-13Z" stroke="#241B3D" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
