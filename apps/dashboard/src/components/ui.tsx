import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "warm" | "ghost" | "danger";
interface Common { variant?: Variant; size?: "md" | "sm"; arrow?: boolean; loading?: boolean; loadingLabel?: string; children: string; className?: string }

const label = (text: string) => (
  <span className="roll"><span>{text}</span><span aria-hidden="true">{text}</span></span>
);
const cls = ({ variant = "primary", size = "md", className = "" }: Common) => `btn btn-${variant} ${size === "sm" ? "btn-sm" : ""} ${className}`;

export function Btn({ variant, size, arrow, loading, loadingLabel = "Working", children, className, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} disabled={loading || rest.disabled} className={cls({ variant, size, className, children })}>
      {label(loading ? loadingLabel : children)}
      {arrow && <ArrowRight className="arrow" size={15} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}

export function BtnLink({ href, variant, size, arrow, children, className }: Common & { href: string }) {
  return (
    <Link href={href} className={cls({ variant, size, className, children })}>
      {label(children)}
      {arrow && <ArrowRight className="arrow" size={15} strokeWidth={1.75} aria-hidden="true" />}
    </Link>
  );
}

export function Field({ label: l, hint, htmlFor, children }: { label: string; hint?: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium">{l}</label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] text-ink-3">{hint}</p>}
    </div>
  );
}

export const timeAgo = (d: Date | string) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (s < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.round(s / 3600), "hour");
  if (s < 86400 * 30) return rtf.format(-Math.round(s / 86400), "day");
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
