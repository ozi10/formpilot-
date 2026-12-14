import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import Root from "./Root";

document.documentElement.classList.add("js");
const root = document.getElementById("root")!;
const app = <StrictMode><Root path={location.pathname} /></StrictMode>;
// The built page already contains the rendered HTML, so attach to it. In dev the root is empty.
if (root.hasChildNodes()) hydrateRoot(root, app); else createRoot(root).render(app);
