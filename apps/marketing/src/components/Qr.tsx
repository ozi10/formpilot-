import { useEffect, useState } from "react";

/** A real, scannable code drawn in the browser. */
export function Qr({ value, className = "" }: { value: string; className?: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => { let off = false; import("qrcode").then((m) => m.default.toString(value, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1b1a17", light: "#0000" } }).then((x) => { if (!off) setSvg(x); })); return () => { off = true; }; }, [value]);
  return <div role="img" aria-label="QR code" className={`[&>svg]:size-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
