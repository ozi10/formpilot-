import { ArrowRight } from "lucide-react";

export type Label = "warm" | "cold" | "spam";
const STAMP: Record<Label, string> = { warm: "text-warm-ink", cold: "text-cold-ink", spam: "text-spam-ink" };

export function Stamp({ label, className = "" }: { label: Label; className?: string }) {
  return <span className={`stamp ${STAMP[label]} ${className}`}>{label}</span>;
}

export type Tone = "warm" | "sun" | "ink" | "pink" | "cold" | "mint" | "white";
export const TONE: Record<Tone, string> = {
  warm: "bg-warm text-ink",
  sun: "bg-sun text-ink",
  ink: "bg-ink text-white",
  pink: "bg-pink text-ink",
  cold: "bg-cold text-white",
  mint: "bg-mint text-ink",
  white: "bg-white text-ink",
};

export function Pill({ href, tone = "warm", arrow, small, className = "", children, ...rest }: { href: string; tone?: Tone; arrow?: boolean; small?: boolean } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} className={`pill ${small ? "pill-sm" : ""} ${TONE[tone]} ${className}`} {...rest}>
      {children}{arrow && <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />}
    </a>
  );
}

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`sticker overflow-hidden rounded-2xl bg-panel text-[#ece9f2] ${className}`}>{children}</div>;
}

/** Big chunky section heading with an optional coloured second line. */
export function Head({ children, sub, center, color = "text-warm" }: { children: React.ReactNode; sub?: React.ReactNode; center?: boolean; color?: string }) {
  return (
    <h2 className={`chonk text-[clamp(52px,8.5vw,124px)] ${center ? "text-center" : ""}`}>
      {children}{sub && <><br /><span className={color}>{sub}</span></>}
    </h2>
  );
}
