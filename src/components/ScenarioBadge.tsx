import Image from "next/image";

const ICONS: Record<string, string> = {
  skull: "/assets/skeleton.png",
  lightning: "/assets/lightening.png",
  pickaxe: "/assets/mine.png",
  human: "/assets/human.png",
};

export function ScenarioTypeTag({ type }: { type: "long" | "short" }) {
  return (
    <span
      className={`pixel-badge ${
        type === "long" ? "bg-pastelPink" : "bg-pastelMint"
      }`}
    >
      {type === "long" ? "장편" : "단편"}
    </span>
  );
}

export function ScenarioIcon({
  icon,
  size = 28,
  className = "",
}: {
  icon: string;
  size?: number;
  className?: string;
}) {
  const src = ICONS[icon] || ICONS.skull;
  return <Image src={src} alt="" width={size} height={size} className={className} />;
}
