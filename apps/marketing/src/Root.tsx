import App from "./App";
import { LegalPage } from "./legal/LegalPage";

/** One bundle, three pages. The build prerenders each path so it arrives as plain HTML. */
export function pageKind(path: string): "privacy" | "terms" | "home" {
  const p = path.replace(/\/+$/, "");
  return p === "/privacy" ? "privacy" : p === "/terms" ? "terms" : "home";
}

export default function Root({ path }: { path: string }) {
  const k = pageKind(path);
  return k === "home" ? <App /> : <LegalPage kind={k} />;
}
