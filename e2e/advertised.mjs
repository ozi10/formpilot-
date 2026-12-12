/**
 * "Does it do what the website says?" End-to-end check of every claim on the marketing site,
 * driven through real browsers with Playwright.
 *
 * Needs the local stack running: marketing (5173), dashboard (3100), API (8787, DEV_RATE_LIMIT=off) and local Postgres.
 * Run: npm run e2e        Screenshots land in e2e/out/.
 *
 * Results: PASS, FAIL, or NOT BUILT (advertised, but the feature does not exist yet: reported, never counted as passing).
 */
import { chromium } from "playwright";
import pg from "pg";
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";

const SITE = process.env.SITE_URL ?? "http://localhost:5173";
const DASH = process.env.DASH_URL ?? "http://localhost:3100";
const API = process.env.API_URL ?? "http://localhost:8787";
const DB = process.env.DATABASE_URL ?? "postgres://postgres:pw@localhost:54329/formpilot";
const OUT = new URL("./out/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const results = [];
let section = "";
const check = (name, ok, detail = "") => { results.push({ section, name, status: ok ? "PASS" : "FAIL", detail }); console.log(`${ok ? "  PASS" : "  FAIL"}  ${name}${detail && !ok ? `  → ${detail}` : ""}`); };
const notBuilt = (name, detail) => { results.push({ section, name, status: "NOT BUILT", detail }); console.log(`  NOT BUILT  ${name}  → ${detail}`); };
async function part(title, fn) {
  section = title; console.log(`\n${title}`);
  try { await fn(); } catch (e) { check(`${title} ran to the end`, false, String(e).split("\n")[0]); }
}

const browser = await chromium.launch();
const errors = [];
const page = async (ctx, opts) => { const p = await (ctx ?? browser).newPage(opts); p.on("pageerror", (e) => errors.push(`${p.url()}: ${e}`)); return p; };
const db = new pg.Client({ connectionString: DB }); await db.connect();
const tag = Date.now();

/** A stand-in for a customer's website: a real local server (Chrome only lets a local page call the local API). */
const sites = new Map();
const siteServer = createServer((req, res) => { res.setHeader("content-type", "text/html"); res.end(sites.get(new URL(req.url, "http://x").pathname) ?? "not found"); });
await new Promise((r) => siteServer.listen(9911, "127.0.0.1", r));
const SITE_HOST = "http://127.0.0.1:9911";
const owner = `owner-${tag}@example.com`;

// Shadow DOM helpers for the embedded form.
const sh = (p, sel = "[data-fillin]") => ({
  q: (s) => p.locator(`${sel} >> ${s}`),
  eval: (fn, arg) => p.evaluate(([sel, src, arg]) => new Function("root", "arg", `return (${src})(root, arg)`)(document.querySelector(sel).shadowRoot, arg), [sel, fn.toString(), arg]),
  ready: () => p.waitForFunction((sel) => document.querySelector(sel)?.shadowRoot?.querySelector("form"), sel),
  done: () => p.waitForFunction((sel) => document.querySelector(sel)?.shadowRoot?.querySelector(".panel"), sel),
});

let dash, formUrl, key, apiKeyHtml, fetchCode, embedCode, hostedLink;

// ------------------------------------------------------------------------------------------------
await part("1. Marketing site", async () => {
  const p = await page(null, { viewport: { width: 1440, height: 950 } });
  await p.goto(SITE); await p.waitForTimeout(1500);
  for (const [label, id] of [["Features", "features"], ["How it works", "how"], ["Pricing", "pricing"], ["FAQ", "faq"]]) {
    await p.locator("header nav a", { hasText: label }).click(); await p.waitForTimeout(1300);
    const top = await p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, id);
    check(`Nav “${label}” scrolls to its section`, Math.abs(top - 64) < 40, `section top ${Math.round(top)}px`);
  }
  const cta = await p.locator("a", { hasText: "Create a free form" }).first().getAttribute("href");
  check("“Create a free form” goes to sign up", /\/signup/.test(cta ?? ""), cta);

  const txt = await p.innerText("#pricing");
  check("Pricing: Free is $0 forever", /\$0\s*forever/.test(txt));
  await p.locator("#pricing button", { hasText: "Monthly" }).click(); await p.waitForTimeout(600);
  const monthly = await p.innerText("#pricing");
  check("Pricing: Pro $9 and Business $19 a month", monthly.includes("$9") && monthly.includes("$19"));
  await p.locator("#pricing button", { hasText: "Yearly" }).click(); await p.waitForTimeout(600);
  const yearly = await p.innerText("#pricing");
  check("Pricing: yearly gives 2 months free ($90 and $190 a year)", /\$90\s*a year/.test(yearly) && /\$190\s*a year/.test(yearly) && yearly.includes("2 months free"));
  check("Pricing: no rupee or India wording left", !/₹|INR|India/.test(await p.innerText("body")));
  check("Pricing: unlimited submissions on every plan", (txt.match(/Submissions\s*\n?\s*Unlimited/g) ?? []).length === 3);

  await p.fill("#ea-email", "not-an-email"); await p.locator("#early-access button[type=submit]").click(); await p.waitForTimeout(800);
  check("Waitlist rejects a bad email with a clear message", (await p.innerText("#ea-error")).length > 0);
  await p.fill("#ea-email", `wait-${tag}@example.com`); await p.locator("#early-access button[type=submit]").click();
  await p.waitForSelector("text=You’re on the list", { timeout: 8000 });
  const saved = await db.query("select 1 from waitlist where email = $1", [`wait-${tag}@example.com`]);
  check("Waitlist signup is saved", saved.rowCount === 1);

  const m = await page(null, { viewport: { width: 390, height: 844 } });
  await m.goto(SITE); await m.waitForTimeout(1500);
  check("Phone: no sideways scrolling", (await m.evaluate(() => document.documentElement.scrollWidth)) <= 390);
  await m.click("button[aria-controls=mobile-menu]"); await m.locator("#mobile-menu a", { hasText: "Pricing" }).click(); await m.waitForTimeout(1300);
  check("Phone: menu opens and jumps to Pricing", Math.abs(await m.evaluate(() => document.getElementById("pricing").getBoundingClientRect().top - 64)) < 40);
  await p.close(); await m.close();
});

// ------------------------------------------------------------------------------------------------
await part("2. Sign up and create a form", async () => {
  dash = await page(null, { viewport: { width: 1440, height: 1100 } });
  await dash.goto(`${DASH}/signup`); await dash.fill("#name", "Northstar Insurance"); await dash.fill("#email", owner); await dash.fill("#password", "correct-horse-battery");
  await dash.click("button[type=submit]"); await dash.waitForURL(`${DASH}/forms`);
  const main = await dash.innerText("main");
  check("Free plan shows unlimited submissions", main.includes("unlimited"));
  await dash.goto(`${DASH}/forms/new`); await dash.fill("#name", "Car insurance quote"); await dash.fill("#destination_email", "secret-inbox@northstar-insure.example");
  await dash.click("button[type=submit]"); await dash.waitForURL(/tab=build/);
  formUrl = dash.url().split("?")[0];
  const labels = await dash.$$eval('[aria-label^="Label for block"]', (a) => a.map((i) => i.value));
  check("New form opens on Build with Name, Email, Message", labels.join("|") === "Name|Email|Message");
});

// ------------------------------------------------------------------------------------------------
const OPTION_TYPES = { Dropdown: "Coverage", "Choose one": "Policy type", "Choose several": "Add-ons" };
await part("3. Build a form with every block type", async () => {
  const p = dash;
  const labels = () => p.$$eval('[aria-label^="Label for block"]', (a) => a.map((i) => i.value));
  const typeLabel = async (text) => { await p.keyboard.press(process.platform === "darwin" ? "Meta+A" : "Control+A"); await p.keyboard.type(text); };
  const viaButton = async (btn, label, options) => {
    await p.getByRole("button", { name: btn, exact: true }).click();
    if (label) await typeLabel(label);
    if (options) await p.locator('textarea[id^="opt-"]').last().fill(options.join("\n"));
  };
  const viaSlash = async (query, pick, label) => {
    await p.fill('[aria-label="Add a block"]', `/${query}`);
    await p.locator("#slash-menu [role=option]", { hasText: pick }).first().waitFor();
    await p.keyboard.press("Enter"); await typeLabel(label);
  };
  await viaButton("Phone", "Phone number");
  await viaSlash("web", "Web address", "Company website");
  await viaSlash("num", "Number", "Car age in years");
  await viaButton("Date", "Policy start date");
  await viaButton("Dropdown", "Coverage", ["Third party", "Comprehensive", "Gap coverage"]);
  await viaButton("Choose one", "Policy type", ["Health", "Life", "Motor"]);
  await viaButton("Choose several", "Add-ons", ["Roadside assistance", "Rental car cover", "Key cover"]);
  // Typing a question and pressing Enter makes a short-text block.
  await p.fill('[aria-label="Add a block"]', "Vehicle number"); await p.keyboard.press("Enter");
  await viaButton("Star rating");
  await viaButton("Opinion scale (0–10)");
  await viaButton("Satisfaction");
  await viaButton("Long text", "What went wrong?");
  await viaButton("Single tick box", "I agree to be contacted");
  const all = await labels();
  check("All 14 block types added (slash menu, buttons, Enter)", all.length === 16, all.join(" | "));

  const settings = async (label) => {
    const i = (await labels()).indexOf(label);
    await p.locator('[aria-label="Block settings"], [aria-label="Close block settings"]').nth(i).click();
    return i;
  };
  // Required: Policy type and the consent tick box.
  await settings("Policy type"); await p.locator("label", { hasText: /^Required$/ }).locator("input").check();
  await settings("I agree to be contacted"); await p.locator("label", { hasText: "Must be ticked" }).locator("input").check();
  // Rule 1: Vehicle number only for Motor.
  await settings("Vehicle number");
  await p.locator("label", { hasText: "Show only if…" }).locator("input").check();
  await p.selectOption('select[aria-label="Condition field"]', { label: "Policy type" });
  await p.selectOption('select[aria-label="Condition value"]', "Motor");
  // Rule 2: "What went wrong?" only when satisfaction is at most Unhappy.
  await settings("What went wrong?");
  await p.locator("label", { hasText: "Show only if…" }).locator("input").check();
  await p.selectOption('select[aria-label="Condition field"]', { label: "How satisfied are you with our service?" });
  await p.selectOption('select[aria-label="Condition"]', "lte");
  await p.selectOption('select[aria-label="Condition value"]', "Unhappy");
  // Reorder: drag-free move with the arrow buttons.
  const before = await labels(); const iPhone = before.indexOf("Phone number");
  await p.locator('[aria-label="Move up"]').nth(iPhone).click();
  check("Arrow buttons reorder blocks", (await labels())[iPhone - 1] === "Phone number");
  await p.locator('[aria-label="Move down"]').nth(iPhone - 1).click();

  // Design: title, intro, thank-you, accent, hidden field.
  await p.click("summary:has-text('Design and page')");
  await p.fill('input[placeholder="Get a free quote"]', "Get a car insurance quote");
  await p.fill('textarea[placeholder^="Tell us"]', "An advisor calls you back the same day.");
  await p.fill('input[placeholder^="Your message was sent"]', "Thanks! An advisor will call you within the hour.");
  await p.click('button[aria-label="Accent #2563eb"]');
  await p.click('button:has-text("utm_source")');

  await p.waitForFunction(() => document.querySelector("[data-testid=preview]")?.shadowRoot?.querySelector(".smiley"));
  check("Live preview draws the form while you edit", await p.evaluate(() => document.querySelector("[data-testid=preview]").shadowRoot.querySelectorAll(".row, fieldset").length >= 14));
  await p.click("button:has-text('Save changes')"); await p.waitForSelector("text=Saved.");
  await p.reload(); await p.waitForSelector('[aria-label^="Label for block"]');
  check("Everything is saved and comes back after a reload", (await labels()).length === 16);

  await p.goto(`${formUrl}?tab=setup`);
  hostedLink = await p.$eval('[data-testid="hosted-link"]', (e) => e.textContent);
  key = hostedLink.split("/f/")[1];
  const codes = await p.$$eval("pre code", (a) => a.map((c) => c.textContent));
  embedCode = codes.find((c) => c.includes("embed.js")); apiKeyHtml = codes.find((c) => c.startsWith("<form")); fetchCode = codes.find((c) => c.includes("await fetch("));
  check("Share tab gives a link, a script embed, HTML and JS", !!(hostedLink && embedCode && apiKeyHtml && fetchCode));
  await p.screenshot({ path: `${OUT}share-tab.png`, fullPage: true });
});

// ------------------------------------------------------------------------------------------------
await part("4. Your email never appears in public code", async () => {
  const secret = "secret-inbox@northstar-insure.example";
  const config = await (await fetch(`${API}/form/${key}`)).text();
  const hosted = await (await fetch(hostedLink)).text();
  const js = await (await fetch(`${API}/embed.js`)).text();
  check("Not in the form config the embed loads", !config.includes(secret));
  check("Not in the hosted page", !hosted.includes(secret));
  check("Not in the embed script", !js.includes(secret));
  check("Not in the HTML or JS snippets", !apiKeyHtml.includes(secret) && !fetchCode.includes(secret) && !embedCode.includes(secret));
});

// ------------------------------------------------------------------------------------------------
async function fillAll(f, { motor = true, unhappy = true, name, email }) {
  await f.q("input[type=text]").first().fill(name);
  await f.q("input[type=email]").fill(email);
  await f.q("textarea").first().fill("Need cover for a 2022 Honda Civic");
  await f.q("input[type=tel]").fill("+1 415 555 0132");
  await f.q("input[type=url]").fill("https://northstar.example");
  await f.q("input[type=number]").fill("3");
  await f.q("input[type=date]").fill("2027-01-15");
  await f.q("select").selectOption("Comprehensive");
  await f.q(`label.opt:has-text("${motor ? "Motor" : "Health"}")`).click();
  await f.q("label.opt:has-text('Rental car cover')").click(); await f.q("label.opt:has-text('Key cover')").click();
  if (motor) await f.q("input[type=text]").nth(1).fill("7ABC123");
  await f.q(".rating .pick").nth(3).click();
  await f.q(".scale .pick").nth(9).click();
  await f.q(".smiley .pick").nth(unhappy ? 1 : 4).click();
  if (unhappy) await f.q("textarea").last().fill("Last claim took 3 weeks");
  await f.q("label.opt:has-text('I agree to be contacted')").click();
}
async function inboxEntry(name, spam = false) {
  await dash.goto(spam ? `${formUrl}?filter=spam` : formUrl);
  const s = dash.locator("summary", { hasText: name });
  if (!(await s.count())) return null;
  await s.first().click();
  return dash.locator("details[open] dl").first().innerText();
}

await part("5. Hosted link: every block works", async () => {
  const h = await page(null, { viewport: { width: 1000, height: 1400 } }); const f = sh(h);
  await h.goto(`${hostedLink}?utm_source=instagram&evil=<script>`); await f.ready();
  check("Page title and intro from Design", (await h.title()) === "Get a car insurance quote" && (await f.q("h1").textContent()) === "Get a car insurance quote");
  check("Accent colour applied to the button", (await f.q("button[type=submit]").evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgb(37, 99, 235)");
  check("Free plan shows “Powered by Fillin”", (await f.q("a.brand").count()) === 1);
  // Required fields block an empty submit.
  await f.q("button[type=submit]").click(); await h.waitForTimeout(400);
  check("Required fields stop an empty submit", (await f.q(".panel").count()) === 0 && !(await f.eval((r) => r.querySelector("form").checkValidity())));
  const vis = (label) => f.eval((r, l) => !([...r.querySelectorAll(".row, fieldset")].find((x) => x.textContent.includes(l))?.hidden), label);
  check("“Vehicle number” hidden until Motor", !(await vis("Vehicle number")));
  check("“What went wrong?” hidden until unhappy", !(await vis("What went wrong?")));
  await fillAll(f, { name: "Sam Rivera", email: "sam@example.com" });
  check("Rules reveal both follow-ups", (await vis("Vehicle number")) && (await vis("What went wrong?")));
  await h.screenshot({ path: `${OUT}hosted-filled.png`, fullPage: true });
  await f.q("button[type=submit]").click(); await f.done();
  check("Custom thank-you message shown", (await f.q(".panel").innerText()).includes("An advisor will call you within the hour"));
  check("Branding still shown after sending", (await f.q("a.brand").count()) === 1);

  const dl = await inboxEntry("Sam Rivera");
  const want = ["sam@example.com", "Need cover for a 2022 Honda Civic", "+1 415 555 0132", "https://northstar.example", "3", "2027-01-15", "Comprehensive", "Motor", "Rental car cover, Key cover", "7ABC123", "4 of 5 ★", "9 of 10", "🙁 Unhappy", "Last claim took 3 weeks", "Yes", "instagram"];
  const missing = want.filter((w) => !dl?.includes(w));
  check("Inbox shows all 14 answers and the utm_source", missing.length === 0, `missing: ${missing.join(", ")}`);
  check("Unlisted URL parameters are not captured", !dl?.includes("evil"));

  // Second visitor: Health and happy. Hidden required questions must not block, and must not be sent.
  const h2 = await page(); const f2 = sh(h2);
  await h2.goto(hostedLink); await f2.ready();
  await fillAll(f2, { motor: false, unhappy: false, name: "Taylor Brooks", email: "taylor@example.com" });
  await f2.q("button[type=submit]").click(); await f2.done();
  const dl2 = await inboxEntry("Taylor Brooks");
  check("Hidden questions are not sent", !!dl2 && !dl2.includes("Vehicle number") && !dl2.includes("What went wrong"));
  await h.close(); await h2.close();
});

// ------------------------------------------------------------------------------------------------
await part("6. Script embed on someone else's website", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 1500 } });
  const site = SITE_HOST;
  sites.set("/landing", `<!doctype html><html><head><title>Acme</title>
    <style>* { color: red !important; font-family: Comic Sans MS !important } input, button { display: none !important } form { border: 9px solid lime }</style></head>
    <body><h1>Acme Insurance</h1><main id="quote"></main>${embedCode}</body></html>`);
  const p = await page(ctx); const f = sh(p);
  await p.goto(`${site}/landing?utm_source=google`); await f.ready();
  check("Form appears where the script tag is", (await p.locator("[data-fillin]").count()) === 1);
  check("The site's CSS cannot break it (shadow DOM)", await f.eval((r) => getComputedStyle(r.querySelector("button[type=submit]")).display !== "none"));
  await fillAll(f, { name: "Embed Visitor", email: "embed@example.com" });
  await f.q("button[type=submit]").click(); await f.done();
  check("Stays on the page and shows the thank-you", p.url().startsWith(site));
  const dl = await inboxEntry("Embed Visitor");
  check("Submission saved with utm_source from the site's address", !!dl && dl.includes("google") && dl.includes("7ABC123"));
  await ctx.close();
});

// ------------------------------------------------------------------------------------------------
await part("7. Plain HTML pasted into a site", async () => {
  const ctx = await browser.newContext();
  const site = SITE_HOST;
  sites.set("/contact", `<!doctype html><html><body>${apiKeyHtml.replace("<form ", '<form id="fp" ')}</body></html>`);
  const p = await page(ctx);
  await p.goto(`${site}/contact`);
  await p.fill("#fp-name", "Html Visitor"); await p.fill("#fp-email", "html@example.com");
  await p.check('input[name="policy_type"][value="Motor"]');
  await p.check('input[name="add_ons"][value="Roadside assistance"]'); await p.check('input[name="add_ons"][value="Key cover"]');
  await p.check('input[name^="how_would_you_rate"][value="5"]');
  await p.check('input[name^="how_likely"][value="10"]');
  await p.check('input[name^="how_satisfied"][value="Very happy"]');
  await p.check('input[name="i_agree_to_be_contacted"]');
  await Promise.all([p.waitForNavigation(), p.click("#fp button[type=submit]")]);
  const body = await p.innerText("body");
  check("Visitor lands on a friendly thank-you page, not raw JSON", !body.trim().startsWith("{") && /thank/i.test(body), body.slice(0, 80));
  const dl = await inboxEntry("Html Visitor");
  check("All ticked boxes are kept", !!dl && dl.includes("Roadside assistance, Key cover"));
  check("Rating, scale and satisfaction arrive from plain HTML", !!dl && dl.includes("5 of 5 ★") && dl.includes("10 of 10") && dl.includes("😄 Very happy"));
  await ctx.close();
});

// ------------------------------------------------------------------------------------------------
await part("8. JavaScript fetch snippet", async () => {
  const p = await page();
  await p.goto(`${API}/f/${key}`); // any page; the snippet runs in a browser
  const res = await p.evaluate(async (code) => { const fn = new Function(`return (async () => { ${code}; return success; })()`); return fn(); }, fetchCode);
  check("The copied JS code runs and returns success", res === true);
  check("It arrives in the inbox", !!(await inboxEntry("Jordan Ellis")));
  await p.close();
});

// ------------------------------------------------------------------------------------------------
const post = (body, headers = {}) => fetch(`${API}/submit`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
await part("9. Spam and duplicates", async () => {
  const r = await post({ access_key: key, name: "Bot McSpam", email: "bot@spam.example", message: "cheap backlinks", botcheck: "on" });
  check("A bot that fills the hidden trap still gets “success”", r.ok);
  check("…and is held in Spam review, not the inbox", (await inboxEntry("Bot McSpam")) === null && (await inboxEntry("Bot McSpam", true)) !== null);
  const dup = { access_key: key, name: "Double Click", email: "dup@example.com", message: "same message" };
  await post(dup); await post(dup);
  const n = await db.query("select count(*)::int as n from submissions s join forms f on f.id = s.form_id where f.access_key = $1 and s.fields->>'name' = 'Double Click'", [key]);
  check("The same submission twice within 10 minutes is saved once", n.rows[0].n === 1, `${n.rows[0].n} saved`);
});

// ------------------------------------------------------------------------------------------------
await part("10. Unlimited submissions on the free plan", async () => {
  const sent = await Promise.all(Array.from({ length: 40 }, (_, i) => post({ access_key: key, name: `Bulk ${i}`, email: `bulk${i}@example.com`, message: `lead ${i}` })));
  const n = await db.query("select count(*)::int as n from submissions s join forms f on f.id = s.form_id where f.access_key = $1 and s.fields->>'name' like 'Bulk %'", [key]);
  check("40 quick submissions all accepted and saved", sent.every((r) => r.ok) && n.rows[0].n === 40, `${n.rows[0].n} saved`);
});

// ------------------------------------------------------------------------------------------------
await part("11. Settings: redirect, pause, new key, export", async () => {
  // Redirect after a plain HTML post.
  await dash.goto(`${formUrl}?tab=settings`);
  await dash.fill("#redirect_url", "https://northstar.example/thank-you"); await dash.click("button:has-text('Save changes')"); await dash.waitForSelector("text=Saved");
  const r = await fetch(`${API}/submit`, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", accept: "text/html" }, body: new URLSearchParams({ access_key: key, name: "Redirect Test", email: "r@example.com" }) });
  check("Thank-you page redirect works", r.status === 303 && r.headers.get("location") === "https://northstar.example/thank-you", `${r.status} ${r.headers.get("location")}`);

  // Pause.
  await dash.goto(`${formUrl}?tab=settings`); await dash.click("button:has-text('Disable form')"); await dash.waitForSelector("text=Enable form");
  const off = await post({ access_key: key, name: "While off", email: "off@example.com" });
  const unknown = await post({ access_key: "x".repeat(32), name: "Nobody", email: "n@example.com" });
  check("A disabled form refuses submissions, same as an unknown key", off.status === 404 && unknown.status === 404 && (await off.text()) === (await unknown.text()));
  const h = await page(); await h.goto(hostedLink); await h.waitForTimeout(1500);
  check("The hosted link says it is not accepting messages", (await h.locator("[data-fillin]").evaluate((e) => e.shadowRoot?.textContent ?? "")).includes("not accepting"));
  await dash.click("button:has-text('Enable form')"); await dash.waitForSelector("text=Disable form");
  check("Turning it back on works", (await post({ access_key: key, name: "Back on", email: "on@example.com" })).ok);

  // Export.
  const csv = await (await dash.request.get(`${formUrl}/export`)).text();
  const head = csv.split("\n")[0];
  check("CSV export has a column per question, in order", ["Name", "Email", "Phone number", "Policy type", "How would you rate us?", "utm_source"].every((c) => head.includes(c)), head.slice(0, 160));
  check("CSV includes every saved lead", csv.includes("Sam Rivera") && csv.includes("Bulk 39") && csv.includes("Embed Visitor"));

  // New key.
  await dash.click("button:has-text('Regenerate key')"); await dash.click("button:has-text('Replace key')"); await dash.waitForTimeout(1500);
  const newKey = (await db.query("select access_key from forms where id = $1", [formUrl.split("/").pop()])).rows[0].access_key;
  check("After a new key, the old key stops working at once", newKey !== key && (await post({ access_key: key, name: "Old key", email: "o@example.com" })).status === 404 && (await post({ access_key: newKey, name: "New key", email: "k@example.com" })).ok);
  key = newKey; hostedLink = `${API}/f/${newKey}`;
});

// ------------------------------------------------------------------------------------------------
await part("12. Paid plans remove the branding", async () => {
  await db.query(`update workspaces set plan = 'pro' where id = (select workspace_id from members where user_id = (select id from "user" where email = $1))`, [owner]);
  const h = await page(); const f = sh(h); await h.goto(hostedLink); await f.ready();
  check("Pro: no “Powered by Fillin”", (await f.q("a.brand").count()) === 0);
  await dash.goto(`${DASH}/forms`);
  check("Pro: AI scoring allowance is 2,000", (await dash.innerText("main")).includes("of 2,000"));
  await db.query(`update workspaces set plan = 'free' where id = (select workspace_id from members where user_id = (select id from "user" where email = $1))`, [owner]);
});

// ------------------------------------------------------------------------------------------------
await part("13. Phones", async () => {
  const m = await page(null, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }); const f = sh(m);
  await m.goto(hostedLink); await f.ready();
  check("Hosted form fits a 375px phone", (await m.evaluate(() => document.documentElement.scrollWidth)) <= 375);
  const tiles = await f.eval((r) => [...r.querySelectorAll(".scale .face")].map((e) => e.getBoundingClientRect()));
  check("0–10 scale stays on one line on a phone", new Set(tiles.map((t) => Math.round(t.top))).size === 1);
  check("Scale buttons are big enough to tap (≥ 24px)", tiles.every((t) => t.width >= 24 && t.height >= 24), tiles.map((t) => Math.round(t.width)).join(","));
  await m.screenshot({ path: `${OUT}hosted-phone.png`, fullPage: true });
  await m.close();
});

// ------------------------------------------------------------------------------------------------
await part("14. Advertised features that are not built yet", async () => {
  const s = await db.query("select count(*)::int as n from submissions s join forms f on f.id = s.form_id where f.access_key = $1 and s.score is not null", [key]);
  if (s.rows[0].n > 0) check("AI scores every lead (warm, cold or spam)", true); else notBuilt("AI scores every lead warm, cold or spam, with a reason", "submissions are queued, but no scoring worker exists yet");
  await dash.goto(`${formUrl}?tab=setup`);
  if ((await dash.innerText("main")).includes("Email alerts are not live yet")) notBuilt("Every lead is emailed to you, label in the subject, Reply-To set", "no email sending is connected (the dashboard says so)");
  else check("Email alerts are live", true);
  notBuilt("Destination email verification before the first send", "the address is stored but never verified");
  notBuilt("Spam scored by AI (beyond the hidden trap and duplicates)", "depends on AI scoring");
});

// ------------------------------------------------------------------------------------------------
section = "Page errors";
check("No JavaScript errors on any page", errors.length === 0, errors.slice(0, 3).join(" | "));

await browser.close(); await db.end(); siteServer.close();
const count = (s) => results.filter((r) => r.status === s).length;
console.log(`\n${count("PASS")} passed · ${count("FAIL")} failed · ${count("NOT BUILT")} advertised but not built yet`);
if (count("FAIL")) { console.log("\nFailures:"); for (const r of results.filter((r) => r.status === "FAIL")) console.log(`  [${r.section}] ${r.name}${r.detail ? ` → ${r.detail}` : ""}`); }
process.exit(count("FAIL") ? 1 : 0);
