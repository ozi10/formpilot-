/**
 * AWS Lambda entry (Function URL, payload format 2.0). Runs the same handlers as the Cloudflare Worker.
 * Database: Neon over HTTP as the restricted worker login role. Rate limits live in Postgres.
 */
import { neon } from "@neondatabase/serverless";
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import { makeDeps, makeWaitlistDeps, type Ports, type Query } from "../src/deps";
import { handleSubmit } from "../src/handler";
import { handleWaitlist } from "../src/waitlist";
import { notFound } from "../src/respond";
import { FORM_DAILY_AI_CAP, PLANS, fieldsFromSettings, flushReports, initReporting, digestEmail, leadEmail, mailLimitUntil, sendMailResult, alertPrefsFromSettings, effectiveAlerts, reportError, scoreLead, scoringPausedFromSettings, sendMail, type PlanId } from "@formpilot/shared";
import { chunkyFont, embedScript, handleFormConfig, hostedPage } from "../src/config";

interface UrlEvent {
  rawPath: string;
  rawQueryString?: string;
  headers: Record<string, string>;
  body?: string;
  isBase64Encoded?: boolean;
  requestContext: { http: { method: string; sourceIp: string } };
}

initReporting({ dsn: process.env.SENTRY_DSN, environment: "production", release: process.env.AWS_LAMBDA_FUNCTION_VERSION });
const APP_URL = (process.env.APP_URL ?? "https://app.fillinn.in").replace(/\/$/, "");
const sql = neon(process.env.DATABASE_URL ?? "");
const q: Query = <T>(text: string, params: unknown[] = []) => sql.query(text, params) as Promise<T[]>;

type Row = { form_id: string; fields: Record<string, string>; label: "warm" | "cold" | "spam" | null; score: number | null; reason: string | null; name: string; criteria: string; destination_email: string; settings: unknown; workspace_id: string; plan: PlanId };

/** Scores the lead (within the plan's monthly allowance), saves the result, then emails the owner if the address is confirmed. */
/** Remember that Resend refused us for quota, so the dashboard can say why alerts are late. Never lets a failed note break the job. */
async function noteMailLimit(limit: "daily" | "monthly") {
  try {
    await q("insert into service_status (key, active_until, detail) values ('mail_limit', $1, $2) on conflict (key) do update set active_until = excluded.active_until, detail = excluded.detail, updated_at = now()", [mailLimitUntil(limit).toISOString(), limit]);
  } catch (e) { console.error("could not note mail limit", String(e)); }
}

async function processLead(submissionId: string, notify: boolean) {
  const r = (await q<Row>(
    "select s.form_id, s.fields, s.label, s.score, s.reason, s.workspace_id, f.name, f.criteria, f.destination_email, f.settings, w.plan from submissions s join forms f on f.id = s.form_id join workspaces w on w.id = s.workspace_id where s.id = $1",
    [submissionId],
  ))[0];
  if (!r) return;
  const labelOf = new Map(fieldsFromSettings(r.settings as never).map((d) => [d.name, d.label]));
  const entries = Object.entries(r.fields).map(([k, v]) => ({ label: labelOf.get(k) ?? k, value: String(v) }));

  // Paused forms skip scoring entirely: no AI call, and nothing counted against the monthly allowance.
  const paused = scoringPausedFromSettings(r.settings);
  const month = new Date().toISOString().slice(0, 8) + "01";
  const limit = PLANS[r.plan]?.limits.aiScores ?? 0;
  // One form can't burn the whole month: past its daily cap, new leads are saved and emailed but not scored, and nothing is counted against the allowance.
  const scoredToday = paused ? 0 : Number((await q<{ n: string }>("select count(*) as n from submissions where form_id = $1 and label is not null and created_at > now() - interval '24 hours'", [r.form_id]))[0]?.n ?? 0);
  const overDaily = scoredToday >= FORM_DAILY_AI_CAP;
  if (overDaily) console.warn("daily AI cap reached for form", r.form_id);
  const used = paused || overDaily ? Infinity : (await q<{ n: number }>("insert into usage_counters (workspace_id, month, ai_scores) values ($1,$2,1) on conflict (workspace_id, month) do update set ai_scores = usage_counters.ai_scores + 1 returning ai_scores as n", [r.workspace_id, month]))[0]?.n ?? 1;
  if (used <= limit) {
    // Owners' own criteria: unlimited within the AI allowance on paid plans, a few leads a month on Free.
    let criteria = "";
    if (r.criteria.trim()) {
      const cap = PLANS[r.plan]?.criteriaScores ?? 0;
      if (PLANS[r.plan]?.criteriaScores === null) criteria = r.criteria;
      else if ((await q("insert into usage_counters (workspace_id, month, criteria_scores) values ($1,$2,1) on conflict (workspace_id, month) do update set criteria_scores = usage_counters.criteria_scores + 1 where usage_counters.criteria_scores < $3 returning criteria_scores", [r.workspace_id, month, cap])).length) criteria = r.criteria;
    }
    const sc = await scoreLead({ apiKey: process.env.GROQ_API_KEY, formName: r.name, criteria, entries });
    if (sc) {
      r.label = sc.label; r.score = sc.score; r.reason = sc.reason;
      await q("update submissions set label=$2, score=$3, reason=$4, status=$5 where id=$1", [submissionId, sc.label, sc.score, sc.reason, sc.label === "spam" ? "spam" : "scored"]);
    }
  }
  if (!notify || r.label === "spam") return;
  // Owners choose per form whether to be emailed for every lead. The daily summary is a separate switch.
  if (!effectiveAlerts(alertPrefsFromSettings(r.settings), !!PLANS[r.plan]?.dailySummary).instant) return;
  const sentLead = await sendMailResult(process.env.RESEND_API_KEY, process.env.MAIL_FROM, leadEmail({ formName: r.name, to: r.destination_email, entries, label: r.label, score: r.score, reason: r.reason, fixUrl: `${APP_URL}/fix/${submissionId}`, note: paused ? "AI scoring is paused for this form, so this lead has no label." : undefined }));
  if (sentLead.limit) await noteMailLimit(sentLead.limit);
}

/**
 * Sends each owner who chose "daily summary" one email with the last 24 hours of leads, grouped by form.
 * Forms that share a notification address in one workspace go in the same email. Quiet days send nothing.
 */
async function sendDigests() {
  const all = await q<{ id: string; name: string; workspace_id: string; destination_email: string; settings: unknown; plan: PlanId }>(
    "select f.id, f.name, f.workspace_id, f.destination_email, f.settings, w.plan from forms f join workspaces w on w.id = f.workspace_id where f.destination_verified and not f.disabled and (f.settings->>'alertDaily' = 'true' or f.settings->>'leadEmails' = 'daily') order by f.created_at");
  const forms = all.filter((f) => PLANS[f.plan]?.dailySummary && alertPrefsFromSettings(f.settings).daily); // a downgraded workspace is back on one email per lead
  const groups = new Map<string, typeof forms>();
  for (const f of forms) { const k = `${f.workspace_id}|${f.destination_email.toLowerCase()}`; groups.set(k, [...(groups.get(k) ?? []), f]); }
  let sent = 0;
  for (const [, fs] of groups) {
    const out = [];
    for (const f of fs) {
      const rows = await q<{ id: string; fields: Record<string, string>; label: "warm" | "cold" | "spam" | null; score: number | null; status: string }>(
        "select id, fields, label, score, status from submissions where form_id = $1 and created_at > now() - interval '24 hours' order by created_at desc limit 300", [f.id]);
      const leads = rows.filter((r) => r.status !== "spam" && r.label !== "spam");
      if (!leads.length) continue;
      const labelOf = new Map(fieldsFromSettings(f.settings as never).map((d) => [d.name, d.label]));
      out.push({
        name: f.name, spam: rows.length - leads.length,
        leads: leads.map((r) => {
          const entries = Object.entries(r.fields).map(([k, v]) => ({ label: labelOf.get(k) ?? k, value: String(v) }));
          const who = entries.find((e) => /^(full )?name$/i.test(e.label))?.value ?? entries.find((e) => /@/.test(e.value))?.value ?? "A visitor";
          const msg = entries.find((e) => /message|enquiry|details|need|about/i.test(e.label))?.value ?? entries.find((e) => e.value.length > 40)?.value ?? "";
          return { name: who.slice(0, 60), label: r.label, score: r.score, snippet: msg.replace(/\s+/g, " ").slice(0, 110), fixUrl: `${APP_URL}/fix/${r.id}` };
        }),
      });
    }
    if (!out.length) continue;
    const dg = await sendMailResult(process.env.RESEND_API_KEY, process.env.MAIL_FROM, digestEmail({ to: fs[0]!.destination_email, forms: out, dashboardUrl: `${APP_URL}/forms` }));
    if (dg.ok) sent++; else if (dg.limit) await noteMailLimit(dg.limit);
  }
  console.log("digests sent", sent, "of", groups.size);
}

/** Paid plans last 30 days per payment. Once one has ended, the workspace goes back to Free. The database function can only do that and nothing else. */
async function expirePlans() {
  const r = await q<{ n: number }>("select expire_plans() as n");
  console.log("plans expired", r[0]?.n ?? 0);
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
  // Scoring and email take seconds. Hand them to a second, asynchronous run of this function so the visitor gets their answer straight away.
  async enqueue(m) {
    const fn = process.env.AWS_LAMBDA_FUNCTION_NAME;
    if (fn && !process.env.FILLIN_INLINE_JOBS) {
      try {
        await lambda.send(new InvokeCommand({ FunctionName: fn, InvocationType: "Event", Payload: Buffer.from(JSON.stringify({ job: m })) }));
        return;
      } catch { console.error("async hand-off failed, running inline"); }
    }
    await processLead(m.submissionId, m.notify);
  },
};
const lambda = new LambdaClient({});

/** The form lookup runs on every submission and rarely changes, so keep it for a few seconds per warm instance. */
function briefly<A extends unknown[], R>(fn: (...a: A) => Promise<R | null>, ms: number) {
  const hit = new Map<string, { at: number; v: R }>();
  return async (...a: A) => {
    const k = JSON.stringify(a), c = hit.get(k);
    if (c && Date.now() - c.at < ms) return c.v;
    const v = await fn(...a);
    if (v) { if (hit.size > 500) hit.clear(); hit.set(k, { at: Date.now(), v }); }
    return v;
  };
}
function depsWithCache() {
  const d = makeDeps(q, ports);
  return { ...d, findForm: briefly(d.findForm, 5000) };
}
const cachedDeps = depsWithCache();

export const handler = async (event: UrlEvent | { job: { submissionId: string; notify: boolean } } | { digest: true }) => {
  if ("digest" in event) {
    try { await expirePlans(); } catch (e) { reportError("expire", e); }
    try { await sendDigests(); } catch (e) { reportError("digest", e); }
    await flushReports();
    return;
  }
  if ("job" in event) {
    try { await processLead(event.job.submissionId, event.job.notify); } catch (e) { reportError("lead-job", e); }
    await flushReports();
    return;
  }
  const { method, sourceIp } = event.requestContext.http;
  const url = new URL(`https://${event.headers.host ?? "localhost"}${event.rawPath}${event.rawQueryString ? `?${event.rawQueryString}` : ""}`);
  const headers = new Headers(event.headers);
  headers.set("cf-connecting-ip", sourceIp); // always ours, never the caller's claim
  const raw = event.body ? Buffer.from(event.body, event.isBase64Encoded ? "base64" : "utf8") : undefined;
  const request = new Request(url, { method, headers, body: method === "GET" || method === "HEAD" ? undefined : raw });

  const p = url.pathname;
  const response =
    p === "/embed.js" ? embedScript()
    : p === "/fonts/chunky.woff2" ? chunkyFont()
    : p.startsWith("/f/") ? hostedPage(request)
    : p.startsWith("/form/") ? await handleFormConfig(request, makeDeps(q, ports), process.env.SITE_URL)
    : p === "/submit" ? await handleSubmit(request, cachedDeps)
    : p === "/waitlist" ? await handleWaitlist(request, makeWaitlistDeps(q, ports))
    : notFound();

  await flushReports(); // the function freezes after responding, so send pending reports first
  const out: Record<string, string> = {};
  response.headers.forEach((v, k) => { out[k] = v; });
  return { statusCode: response.status, headers: out, body: Buffer.from(await response.arrayBuffer()).toString("base64"), isBase64Encoded: true };
};
