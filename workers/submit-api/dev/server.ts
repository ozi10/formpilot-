/**
 * Local stand-in for the Cloudflare Worker: same handlers, Node http, a real Postgres via DATABASE_URL.
 * Every query runs as the restricted `worker` role so row level security applies exactly as in production.
 * Run: npm run dev:api
 */
import http from "node:http";
import pg from "pg";
import { makeDeps, makeWaitlistDeps, type Ports, type Query } from "../src/deps";
import { handleSubmit } from "../src/handler";
import { handleWaitlist } from "../src/waitlist";
import { notFound } from "../src/respond";
import { chunkyFont, embedScript, handleFormConfig, hostedPage } from "../src/config";

const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://postgres:pw@localhost:54329/formpilot";
const PORT = Number(process.env.PORT ?? 8787);
const pool = new pg.Pool({ connectionString: DATABASE_URL, max: 5 });

const q: Query = async <T,>(text: string, params: unknown[] = []) => {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local role worker");
    const res = await c.query(text, params as never);
    await c.query("commit");
    return res.rows as T[];
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
};

const hits = new Map<string, number[]>();
const ports: Ports = {
  verifyTurnstile: async () => true, // no Turnstile locally
  rateLimit: async (key, limit, windowSec) => {
    if (process.env.DEV_RATE_LIMIT === "off") return true; // local end-to-end tests only; the limiter has its own unit tests
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowSec * 1000);
    recent.push(now);
    hits.set(key, recent);
    return recent.length <= limit;
  },
  enqueue: async (m) => console.log("[queue] would score", m.submissionId, m.notify ? "(notify)" : "(no notify)"),
};

http.createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
  headers.set("cf-connecting-ip", req.socket.remoteAddress ?? "127.0.0.1");
  const request = new Request(url, { method: req.method, headers, body: req.method === "GET" || req.method === "HEAD" ? undefined : body });

  const response =
    url.pathname === "/embed.js" ? embedScript()
    : url.pathname === "/fonts/chunky.woff2" ? chunkyFont()
    : url.pathname.startsWith("/f/") ? hostedPage(request)
    : url.pathname.startsWith("/form/") ? await handleFormConfig(request, makeDeps(q, ports), process.env.SITE_URL ?? "http://localhost:5173")
    : url.pathname === "/submit" ? await handleSubmit(request, makeDeps(q, ports))
    : url.pathname === "/waitlist" ? await handleWaitlist(request, makeWaitlistDeps(q, ports))
    : notFound();

  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, () => console.log(`submit api on http://localhost:${PORT}  (db: ${DATABASE_URL.replace(/:[^:@/]*@/, ":***@")})`));
