import type { Metadata } from "next";
import "./globals.css";
import { CookieBanner } from "@/components/CookieBanner";

export const metadata: Metadata = { title: { default: "Fillin", template: "%s · Fillin" }, description: "Your forms and the leads worth answering first." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<CookieBanner /></body></html>;
}
