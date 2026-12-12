import type { AnchorHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "ghost" | "warm";
  size?: "md" | "sm";
  arrow?: boolean;
  children: string;
  icon?: ReactNode;
};

/** Label rolls up on hover (duplicate text rises in), arrow nudges, press scales down. */
export function Button({ variant = "primary", size = "md", arrow, children, className = "", ...rest }: Props) {
  return (
    <a className={`btn btn-${variant} ${size === "sm" ? "btn-sm" : ""} ${className}`} {...rest}>
      <span className="roll" aria-hidden="false">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
      {arrow && <ArrowRight className="arrow" size={16} strokeWidth={1.75} aria-hidden="true" />}
    </a>
  );
}

/** Same roll and press behaviour as Button, for real form submission. */
export function SubmitButton({ children, loading, variant = "primary", ...rest }: { children: string; loading?: boolean; variant?: "primary" | "warm" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" disabled={loading} className={`btn btn-${variant} disabled:cursor-wait disabled:opacity-70`} {...rest}>
      <span className="roll"><span>{loading ? "Sending" : children}</span><span aria-hidden="true">{loading ? "Sending" : children}</span></span>
      <ArrowRight className="arrow" size={16} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
