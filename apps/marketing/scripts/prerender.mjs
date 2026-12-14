// Runs after the client and server builds: puts the rendered page into dist/index.html.
import { readFile, writeFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { render } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
const file = path.join(root, "dist/index.html");
const html = await readFile(file, "utf8");
if (!html.includes('<div id="root"></div>')) throw new Error("prerender: empty root not found in dist/index.html");
// The hero headline is set in the display face, so fetch it with the HTML instead of after the CSS.
const { readdir } = await import("node:fs/promises");
const font = (await readdir(path.join(root, "dist/assets"))).find((f) => f.startsWith("bagel-fat-one-latin-400") && f.endsWith(".woff2"));
const preload = font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />\n  </head>` : "</head>";
await writeFile(file, html.replace("</head>", preload).replace('<div id="root"></div>', `<div id="root">${render()}</div>`));
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log("prerendered dist/index.html");
