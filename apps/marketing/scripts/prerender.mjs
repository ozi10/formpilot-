// Runs after the client and server builds: puts the rendered page into dist/index.html.
import { readFile, writeFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { render } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
const file = path.join(root, "dist/index.html");
const html = await readFile(file, "utf8");
if (!html.includes('<div id="root"></div>')) throw new Error("prerender: empty root not found in dist/index.html");
await writeFile(file, html.replace('<div id="root"></div>', `<div id="root">${render()}</div>`));
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log("prerendered dist/index.html");
