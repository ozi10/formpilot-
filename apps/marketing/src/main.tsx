import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

document.documentElement.classList.add("js");
const root = document.getElementById("root")!;
const app = <StrictMode><App /></StrictMode>;
// The built page already contains the rendered HTML, so attach to it. In dev the root is empty.
if (root.hasChildNodes()) hydrateRoot(root, app); else createRoot(root).render(app);
