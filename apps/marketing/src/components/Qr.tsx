import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** A real, scannable code drawn in the browser. */
export function Qr({ value, className = "" }: { value: string; className?: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => { QRCode.toString(value, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1b1a17", light: "#0000" } }).then(setSvg); }, [value]);
  return <div role="img" aria-label="QR code" className={`[&>svg]:size-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
