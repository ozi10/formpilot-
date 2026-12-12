/**
 * AWS Lambda entry (Function URL, payload format 2.0). Runs the same handlers as the Cloudflare Worker.
 * Database: Neon over HTTP as the restricted worker login role. Rate limits live in Postgres.
 */
import { neon } from "@neondatabase/serverless";
import { makeDeps, makeWaitlistDeps, type Ports, type Query } from "../src/deps";
import { handleSubmit } from "../src/handler";
import { handleWaitlist } from "../src/waitlist";
import { notFound } from "../src/respond";
import { fieldsFromSettings, leadEmail, sendMail } from "@formpilot/shared";
import { embedScript, handleFormConfig, hostedPage } from "../src/config";

interface UrlEvent {
  rawPath: string;
  rawQueryString?: string;
  headers: Record<string, string>;
  body?: string;
  isBase64Encoded?: boolean;
  requestContext: { http: { method: string; sourceIp: string } };
}

const sql = neon(process.env.DATABASE_URL ?? "");
const q: Query = <T>(text: string, params: unknown[] = []) => sql.query(text, params) as Promise<T[]>;

async function notifyOwner(submissionId: string) {
  const rows = await q<{ fields: Record<string, string>; label: "warm" | "cold" | "spam" | null; score: number | null; reason: string | null; name: string; destination_email: string; settings: unknown }>(
    "select s.fields, s.label, s.score, s.reason, f.name, f.destination_email, f.settings from submissions s join forms f on f.id = s.form_id where s.id = $1",
    [submissionId],
  );
  const r = rows[0];
  if (!r || r.label === "spam") return;
  const defs = fieldsFromSettings(r.settings as never);
  const labelOf = new Map(defs.map((d) => [d.name, d.label]));
  const entries = Object.entries(r.fields).map(([k, v]) => ({ label: labelOf.get(k) ?? k, value: String(v) }));
  await sendMail(process.env.RESEND_API_KEY, process.env.MAIL_FROM, leadEmail({ formName: r.name, to: r.destination_email, entries, label: r.label, score: r.score, reason: r.reason }));
}

const ports: Ports = {
  async verifyTurnstile(token, ip) {
    const secret = process.env.TURNSTILE_SECRET;
    if (!token || !secret) return false;
    try {
      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret, response: token, remoteip: ip }) });
      return ((await res.json()) as { success?: boolean }).success === true;
    } catch {
      return false;
    }
  },
  async rateLimit(key, limit, windowSec) {
    const window = Math.floor(Date.now() / (windowSec * 1000));
    const rows = await q<{ count: number }>(
      "insert into rate_limits (key, window_start, count) values ($1, $2, 1) on conflict (key, window_start) do update set count = rate_limits.count + 1 returning count",
      [key, window],
    );
    if (Math.random() < 0.02) await q("delete from rate_limits where window_start < $1", [window - 2]).catch(() => {});
    return (rows[0]?.count ?? 1) <= limit;
  },
  // AI scoring is not built yet, so the alert goes out unscored. Scoring will fill label, score and reason in the same email.
  enqueue: async (m) => { if (m.notify) await notifyOwner(m.submissionId); },
};

export const handler = async (event: UrlEvent) => {
  const { method, sourceIp } = event.requestContext.http;
  const url = new URL(`https://${event.headers.host ?? "localhost"}${event.rawPath}${event.rawQueryString ? `?${event.rawQueryString}` : ""}`);
  const headers = new Headers(event.headers);
  headers.set("cf-connecting-ip", sourceIp); // always ours, never the caller's claim
  const raw = event.body ? Buffer.from(event.body, event.isBase64Encoded ? "base64" : "utf8") : undefined;
  const request = new Request(url, { method, headers, body: method === "GET" || method === "HEAD" ? undefined : raw });

  const p = url.pathname;
  const response =
    p === "/embed.js" ? embedScript()
    : p.startsWith("/f/") ? hostedPage(request)
    : p.startsWith("/form/") ? await handleFormConfig(request, makeDeps(q, ports), process.env.SITE_URL)
    : p === "/submit" ? await handleSubmit(request, makeDeps(q, ports))
    : p === "/waitlist" ? await handleWaitlist(request, makeWaitlistDeps(q, ports))
    : notFound();

  const out: Record<string, string> = {};
  response.headers.forEach((v, k) => { out[k] = v; });
  return { statusCode: response.status, headers: out, body: Buffer.from(await response.arrayBuffer()).toString("base64"), isBase64Encoded: true };
};
