/**
 * Creates (or rotates) the restricted login role the submit Worker connects as, and writes
 * WORKER_DATABASE_URL to the env file. The password is generated here and never printed.
 * Run: npm run db:worker-login   (reads DATABASE_URL_UNPOOLED and DATABASE_URL from .env.local)
 */
import pg from "pg";
import { randomBytes } from "node:crypto";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? ".env.local";
const env = Object.fromEntries(readFileSync(file, "utf8").split("\n").filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
const admin = env.DATABASE_URL_UNPOOLED, pooled = env.DATABASE_URL;
if (!admin || !pooled) throw new Error(`${file} needs DATABASE_URL and DATABASE_URL_UNPOOLED`);

const password = randomBytes(24).toString("base64url");
const c = new pg.Client({ connectionString: admin });
await c.connect();
const exists = (await c.query("select 1 from pg_roles where rolname = 'formpilot_worker'")).rowCount;
// DDL cannot take bind parameters; the password is base64url so it is safe to inline.
await c.query(`${exists ? "alter" : "create"} role formpilot_worker login password '${password}' nosuperuser nocreatedb nocreaterole noinherit`);
await c.query("grant worker to formpilot_worker with inherit true");
await c.end();

const u = new URL(pooled);
u.username = "formpilot_worker";
u.password = password;
const lines = readFileSync(file, "utf8").split("\n").filter((l) => !l.startsWith("WORKER_DATABASE_URL="));
writeFileSync(file, lines.join("\n").replace(/\n*$/, "\n") + `WORKER_DATABASE_URL="${u.toString()}"\n`);
console.log(`${exists ? "rotated" : "created"} role formpilot_worker; WORKER_DATABASE_URL written to ${file}`);
