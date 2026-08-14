import Link from "next/link";

/**
 * "+ 추가" style action button. On mobile it renders as a floating action
 * button pinned to the bottom-right corner (matching the Figma mobile
 * designs); on desktop (md+) it falls back to a normal inline button.
 */
export default function FabLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`pixel-btn-pink fixed bottom-24 right-4 z-30 !py-2.5 shadow-pixel-lg md:static md:bottom-auto md:right-auto md:shadow-pixel-sm ${className}`}
    >
      {children}
    </Link>
  );
}
