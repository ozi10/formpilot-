/**
 * End-to-end proof against a real Neon branch. Seeds one throwaway tenant, then drives the real
 * submit/waitlist handlers through the Neon HTTP driver as the restricted worker role, checks
 * row level security as the owner switches into app_user, and deletes everything it created.
 * Run: npm run db:verify
 */
import pg from "pg";
import { readFileSync } from "node:fs";
import { makeDeps, makeWaitlistDeps, neonQuery, type Ports } from "../../workers/submit-api/src/deps";
import { handleSubmit } from "../../workers/submit-api/src/handler";
import { handleWaitlist } from "../../workers/submit-api/src/waitlist";

const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
const OWNER = env.DATABASE_URL_UNPOOLED!, WORKER = env.WORKER_DATABASE_URL!;
const tag = `verify-${Date.now()}`;
const KEY = `vk${Date.now()}abcdefghij`.slice(0, 32);
const results: [string, boolean, string?][] = [];
const check = (name: string, ok: boolean, detail?: string) => { results.push([name, ok, detail]); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); };

const owner = new pg.Client({ connectionString: OWNER });
await owner.connect();
const q = neonQuery({ DATABASE_URL: WORKER } as never);
const ports: Ports = { verifyTurnstile: async () => true, rateLimit: async () => true, enqueue: async () => {} };

try {
  const uid = tag;
  await owner.query(`insert into "user"(id,name,email) values ($1,'Verify',$2)`, [uid, `${tag}@example.invalid`]);
  const ws = (await owner.query(`insert into workspaces(name) values ($1) returning id`, [tag])).rows[0].id as string;
  await owner.query(`insert into members(workspace_id,user_id) values ($1,$2)`, [ws, uid]);
  const form = (await owner.query(`insert into forms(workspace_id,access_key,name,destination_email) values ($1,$2,'Verify form','v@example.invalid') returning id`, [ws, KEY])).rows[0].id as string;

  const post = (path: string, body: unknown) => new Request(`https://api.test${path}`, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.9" }, body: JSON.stringify(body) });

  // 1. A real submission, through Neon's HTTP driver as the restricted role
  const res = await handleSubmit(post("/submit", { access_key: KEY, name: "Priya", email: "p@example.invalid", message: "Need a quote" }), makeDeps(q, ports));
  check("submit returns success", res.status === 200 && (await res.json() as { success: boolean }).success === true, `status ${res.status}`);
  const rows = (await owner.query(`select fields, status from submissions where form_id = $1`, [form])).rows;
  check("submission row exists with status received", rows.length === 1 && rows[0].status === "received" && rows[0].fields.name === "Priya");
  const usage = (await owner.query(`select submissions from usage_counters where workspace_id = $1`, [ws])).rows[0];
  check("usage counter incremented to 1", usage?.submissions === 1);

  // 2. Duplicate, honeypot, unknown key
  const dupe = await handleSubmit(post("/submit", { access_key: KEY, name: "Priya", email: "p@example.invalid", message: "Need a quote" }), makeDeps(q, ports));
  check("duplicate returns success without a second row", dupe.status === 200 && (await owner.query(`select 1 from submissions where form_id = $1`, [form])).rowCount === 1);
  await handleSubmit(post("/submit", { access_key: KEY, name: "bot", botcheck: "1" }), makeDeps(q, ports));
  check("honeypot is stored as spam", (await owner.query(`select 1 from submissions where form_id = $1 and status = 'spam'`, [form])).rowCount === 1);
  const unknown = await handleSubmit(post("/submit", { access_key: "doesnotexistdoesnotexist" , a: "b" }), makeDeps(q, ports));
  check("unknown key returns 404", unknown.status === 404);

  // 3. The worker role really is restricted
  for (const [label, sql] of [["members", "select * from members"], ["api_keys", "select * from api_keys"], ["auth user table", 'select * from "user"'], ["edit forms", "update forms set disabled = true"]] as const) {
    let denied = false;
    try { await q(sql); } catch (e) { denied = /permission denied/i.test((e as Error).message); }
    check(`worker role is denied: ${label}`, denied);
  }

  // 4. Waitlist through the same path, then the same email again
  const email = `${tag}@example.invalid`;
  const w1 = await handleWaitlist(post("/waitlist", { email, plan: "pro" }), makeWaitlistDeps(q, ports));
  const w2 = await handleWaitlist(post("/waitlist", { email, plan: "pro" }), makeWaitlistDeps(q, ports));
  check("waitlist signup and repeat both succeed", w1.status === 200 && w2.status === 200);
  check("waitlist stored exactly one row", (await owner.query(`select 1 from waitlist where email = $1`, [email])).rowCount === 1);

  // 5. Row level security on Neon: owner switches into app_user
  const as = async (userId: string | null, sql: string) => {
    await owner.query("begin");
    try {
      await owner.query("set local role app_user");
      await owner.query("select set_config('app.user_id', $1, true)", [userId ?? ""]);
      return (await owner.query(sql)).rows;
    } finally { await owner.query("rollback"); }
  };
  check("app_user sees its own 2 submissions", (await as(uid, `select 1 from submissions where workspace_id = '${ws}'`)).length === 2);
  check("a different user sees 0 of them", (await as("someone-else", `select 1 from submissions where workspace_id = '${ws}'`)).length === 0);
  check("no signed-in user sees 0 forms", (await as(null, "select 1 from forms")).length === 0);
} finally {
  await owner.query(`delete from waitlist where email like $1`, [`${tag}%`]);
  await owner.query(`delete from workspaces where name = $1`, [tag]); // cascades to members, forms, submissions, usage
  await owner.query(`delete from "user" where id = $1`, [tag]);
  const left = (await owner.query(`select (select count(*) from "user" where id = $1) + (select count(*) from workspaces where name = $1) as n`, [tag])).rows[0].n;
  console.log(`cleanup: ${left === "0" || left === 0 ? "all test rows removed" : "LEFTOVER ROWS: " + left}`);
  await owner.end();
}
const failed = results.filter((r) => !r[1]);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
