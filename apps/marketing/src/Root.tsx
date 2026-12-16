import App from "./App";
import { LegalPage } from "./legal/LegalPage";
import { LandingPage } from "./pages/LandingPage";
import { TemplatePage } from "./pages/TemplatePage";
import { TemplatesHub } from "./pages/TemplatesHub";
import { pageKind } from "./pages/registry";

export { pageKind };

/** One bundle, every page. The build prerenders each path so it arrives as plain HTML. */
export default function Root({ path }: { path: string }) {
  const k = pageKind(path);
  switch (k.kind) {
    case "privacy": case "terms": return <LegalPage kind={k.kind} />;
    case "templates": return <TemplatesHub />;
    case "landing": return <LandingPage path={k.path} />;
    case "template": return <TemplatePage id={k.id} />;
    default: return <App />;
  }
}
