import { renderToString } from "react-dom/server";
import Root from "./Root";

/** Used at build time to turn the page into plain HTML, so phones see it before any JavaScript runs. */
export const render = (path = "/") => renderToString(<Root path={path} />);

export { homeJsonLd, SITE } from "./seo";
export { extraPages } from "./pages/registry";
