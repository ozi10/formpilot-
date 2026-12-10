import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: { default: "FormPilot", template: "%s · FormPilot" }, description: "Your forms and the leads worth answering first." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
