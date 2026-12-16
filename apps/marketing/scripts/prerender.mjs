// Runs after the client and server builds: puts the rendered page into dist/index.html.
import { readFile, writeFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { render, homeJsonLd, extraPages, SITE } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
const file = path.join(root, "dist/index.html");
const html = await readFile(file, "utf8");
if (!html.includes('<div id="root"></div>')) throw new Error("prerender: empty root not found in dist/index.html");
// The hero headline is set in the display face, so fetch it with the HTML instead of after the CSS.
const { readdir } = await import("node:fs/promises");
const font = (await readdir(path.join(root, "dist/assets"))).find((f) => f.startsWith("bagel-fat-one-latin-400") && f.endsWith(".woff2"));
const preload = font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />\n  </head>` : "</head>";
const base = html.replace("</head>", preload);
const ld = `<script type="application/ld+json">${JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c")}</script>\n  </head>`;
await writeFile(file, base.replace("</head>", ld).replace('<div id="root"></div>', `<div id="root">${render("/")}</div>`));

// The legal pages: same shell and styles, their own title, description and content.
const PAGES = [
  { path: "/privacy", title: "Privacy Policy · Fillinn", description: "What Fillinn collects, why, who it is shared with and how to reach us about your data." },
  { path: "/terms", title: "Terms of Service · Fillinn", description: "The rules for using Fillinn: your account, your forms, acceptable use and our responsibilities." },
];
const { mkdir } = await import("node:fs/promises");
for (const pg of PAGES) {
  const page = base
    .replace(/<title>[^<]*<\/title>/, `<title>${pg.title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${pg.description}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="https://www.fillinn.in${pg.path}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="https://www.fillinn.in${pg.path}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${pg.title}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${pg.description}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${pg.title}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${pg.description}" />`)
    .replace('<div id="root"></div>', `<div id="root">${render(pg.path)}</div>`);
  await mkdir(path.join(root, "dist", pg.path), { recursive: true });
  await writeFile(path.join(root, "dist", pg.path, "index.html"), page);
}

// Template pages and the templates hub: same shell, each with its own title, description, canonical and structured data.
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const extras = extraPages();
for (const pg of extras) {
  const t = esc(pg.title), d = esc(pg.description), url = `${SITE}${pg.path}`;
  const ldTag = pg.jsonLd ? `<script type="application/ld+json">${JSON.stringify(pg.jsonLd).replace(/</g, "\\u003c")}</script>\n  </head>` : "</head>";
  const page = base
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${t}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${d}" />`)
    .replace("</head>", ldTag)
    .replace('<div id="root"></div>', `<div id="root">${render(pg.path)}</div>`);
  await mkdir(path.join(root, "dist", pg.path), { recursive: true });
  await writeFile(path.join(root, "dist", pg.path, "index.html"), page);
}

// The sitemap lists every prerendered page, so a new page can never be forgotten.
const today = new Date().toISOString().slice(0, 10);
const urls = [["/", "1.0", "weekly"], ["/templates", "0.8", "weekly"], ["/form-backend", "0.9", "weekly"], ["/html-form-to-email", "0.8", "weekly"], ...extras.filter((p) => p.path.startsWith("/templates/")).map((p) => [p.path, "0.6", "monthly"]), ["/privacy", "0.3", "yearly"], ["/terms", "0.3", "yearly"]];
await writeFile(path.join(root, "dist/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr, cf]) => `  <url><loc>${SITE}${u === "/" ? "/" : u}</loc><lastmod>${today}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`);
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`prerendered dist/index.html, privacy, terms and ${extras.length} more pages, plus sitemap.xml`);
