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
const base = html.replace("</head>", preload);
await writeFile(file, base.replace('<div id="root"></div>', `<div id="root">${render("/")}</div>`));

// The legal pages: same shell and styles, their own title, description and content.
const PAGES = [
  { path: "/privacy", title: "Privacy Policy · Fillin", description: "What Fillin collects, why, who it is shared with and how to reach us about your data." },
  { path: "/terms", title: "Terms of Service · Fillin", description: "The rules for using Fillin: your account, your forms, acceptable use and our responsibilities." },
];
const { mkdir } = await import("node:fs/promises");
for (const pg of PAGES) {
  const page = base
    .replace(/<title>[^<]*<\/title>/, `<title>${pg.title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${pg.description}" />`)
    .replace('<div id="root"></div>', `<div id="root">${render(pg.path)}</div>`);
  await mkdir(path.join(root, "dist", pg.path), { recursive: true });
  await writeFile(path.join(root, "dist", pg.path, "index.html"), page);
}
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log("prerendered dist/index.html, privacy, terms");
