import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-lilac/60">
      <div className="mx-auto max-w-6xl px-5 pt-10">
        <div className="flex flex-wrap items-center justify-center gap-6 opacity-70">
          <Image src="/assets/hills.png" alt="" width={180} height={40} />
          <Image src="/assets/hills.png" alt="" width={180} height={40} />
          <Image src="/assets/hills.png" alt="" width={180} height={40} />
        </div>
        <div className="mt-4 border-t-2 border-ink" />
        <div className="flex flex-col gap-1 py-6 text-sm text-ink2">
          <span className="font-pixel text-base text-ink">Rights&apos; TRPG</span>
          <span>우리 팀의 D&amp;D / TRPG 플레이를 기록하는 아카이빙 블로그입니다.</span>
          <span className="mt-2 text-xs">&copy; {new Date().getFullYear()} Rights&apos; TRPG. All adventures archived here.</span>
        </div>
      </div>
    </footer>
  );
}
