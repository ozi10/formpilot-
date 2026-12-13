"use client";
import { useEffect, useState } from "react";
import { Btn } from "./ui";

/** A scannable code for the form's hosted page. Drawn in the browser, so nothing about the form leaves the page. */
export function QrCode({ url, name }: { url: string; name: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => { let off = false; import("qrcode").then((m) => m.default.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1b1a17", light: "#ffffff" } }).then((x) => { if (!off) setSvg(x); })); return () => { off = true; }; }, [url]);
  const file = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "form";

  const save = (href: string, ext: string) => { const a = document.createElement("a"); a.href = href; a.download = `${file}-qr.${ext}`; a.click(); };
  const downloadSvg = () => { const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); save(u, "svg"); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  const downloadPng = async () => save(await (await import("qrcode")).default.toDataURL(url, { width: 1024, margin: 2, errorCorrectionLevel: "M" }), "png");

  return (
    <div className="flex flex-wrap items-center gap-5 rounded-xl border border-line bg-card p-4">
      <div role="img" aria-label={`QR code that opens ${name}`} data-testid="qr" className="size-[148px] shrink-0 overflow-hidden rounded-lg border border-line bg-white [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="min-w-[14rem] flex-1">
        <p className="text-[14px] text-ink-2">Print it on a flyer, a menu, a shop window or a business card. Scanning it opens this form on any phone.</p>
        <div className="mt-3 flex flex-wrap gap-2"><Btn type="button" variant="ghost" size="sm" onClick={downloadPng} disabled={!svg}>Download PNG</Btn><Btn type="button" variant="ghost" size="sm" onClick={downloadSvg} disabled={!svg}>Download SVG</Btn></div>
      </div>
    </div>
  );
}
