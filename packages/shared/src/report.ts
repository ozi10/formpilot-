/**
 * Error reporting to Sentry without the SDK: one small POST per error. It sends the error's name, a scrubbed message
 * and a short stack, plus where it happened. Never request bodies, headers, cookies, form answers or addresses, so
 * a customer's lead can never end up in an error report. Does nothing until init is called with a DSN.
 */
interface Config { url: string; key: string; dsn: string; environment: string; release?: string }
let cfg: Config | null = null;
const pending = new Set<Promise<unknown>>();

export function parseDsn(dsn: string): { url: string; key: string } | null {
  try {
    const u = new URL(dsn);
    const project = u.pathname.replace(/^\/+/, "");
    if (!u.username || !/^\d+$/.test(project)) return null;
    return { url: `${u.protocol}//${u.host}/api/${project}/envelope/`, key: u.username };
  } catch {
    return null;
  }
}

export function initReporting(o: { dsn?: string; environment: string; release?: string }) {
  const p = o.dsn ? parseDsn(o.dsn) : null;
  cfg = p ? { ...p, dsn: o.dsn!, environment: o.environment, release: o.release } : null;
}

/** Removes things that look like addresses, tokens or long numbers, then keeps the message short. */
export const scrub = (s: string) =>
  s.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "<email>").replace(/\b(fpk_|sk_|re_)[A-Za-z0-9_]+/g, "<token>").replace(/[A-Za-z0-9_-]{32,}/g, "<id>").replace(/\d{7,}/g, "<n>").slice(0, 200);

const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

/** Fire and forget. In a function that freezes after responding, await flushReports() before returning. */
export function reportError(where: string, err: unknown) {
  if (!cfg) return;
  const c = cfg;
  const e = err instanceof Error ? err : new Error(String(err));
  const event = {
    event_id: hex(16), timestamp: Date.now() / 1000, platform: "node", level: "error", environment: c.environment, release: c.release,
    tags: { where }, exception: { values: [{ type: e.name || "Error", value: scrub(e.message) }] },
    extra: { stack: (e.stack ?? "").split("\n").slice(1, 12).map((l) => l.replace(/\(.*[\\/]/, "(")).join("\n") },
  };
  const body = [JSON.stringify({ event_id: event.event_id, dsn: c.dsn }), JSON.stringify({ type: "event" }), JSON.stringify(event)].join("\n");
  const p = fetch(`${c.url}?sentry_key=${c.key}&sentry_version=7`, { method: "POST", headers: { "content-type": "application/x-sentry-envelope" }, body })
    .catch(() => {}).finally(() => pending.delete(p));
  pending.add(p);
}

export const flushReports = async () => { await Promise.race([Promise.all([...pending]), new Promise((r) => setTimeout(r, 2000))]); };
