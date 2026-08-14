"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "HOME" },
  { href: "/characters", label: "CHARACTERS" },
  { href: "/archive", label: "ARCHIVE" },
  { href: "/goods", label: "GOODS" },
  { href: "/guestbook", label: "GUESTBOOK" },
];

export default function Header() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setIsAdmin(Boolean(d.admin)))
      .catch(() => setIsAdmin(false));
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border-2 border-pastelPink bg-white">
            <Image src="/assets/circle-x_pink.png" alt="Rights' TRPG" width={20} height={20} />
          </span>
          <span className="leading-tight">
            <span className="block font-pixel text-lg text-ink">Rights&apos; TRPG</span>
            <span className="block text-[10px] tracking-widest text-ink2">D&amp;D ADVENTURE LOG</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden flex-wrap items-center gap-2 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`border-2 border-ink rounded-md px-3 py-1.5 font-pixel text-xs transition-colors ${
                isActive(item.href)
                  ? "bg-pastelYellow text-ink"
                  : "bg-white text-ink2 hover:bg-cream"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={isAdmin ? "/admin/dashboard" : "/admin/login"}
            className="border-2 border-ink rounded-md bg-ink px-3 py-1.5 font-pixel text-xs text-cream hover:bg-ink2"
          >
            {isAdmin ? "ADMIN" : "LOGIN"}
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label="메뉴 열기"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-md border-2 border-ink bg-white md:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
            <path d="M4 6h16M4 12h16M4 18h16" stroke="#241B3D" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="border-t-2 border-ink bg-white px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md border-2 border-ink px-3 py-2 font-pixel text-xs ${
                  isActive(item.href) ? "bg-pastelYellow text-ink" : "bg-white text-ink2"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={isAdmin ? "/admin/dashboard" : "/admin/login"}
              className="rounded-md border-2 border-ink bg-ink px-3 py-2 font-pixel text-xs text-cream"
            >
              {isAdmin ? "ADMIN 대시보드" : "관리자 로그인"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
