import { renderToString } from "react-dom/server";
import App from "./App";

/** Used at build time to turn the page into plain HTML, so phones see it before any JavaScript runs. */
export const render = () => renderToString(<App />);
