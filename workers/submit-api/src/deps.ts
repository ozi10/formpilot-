import type { Deps, FormRecord } from "./handler";
import type { WaitlistDeps } from "./waitlist";
import { neon } from "@neondatabase/serverless";
import { sha256Hex } from "./spam";
import { designFromSettings, fieldsFromSettings } from "@formpilot/shared";

export interface Env {
  /** Where the "Powered by Fillinn" link points. */
  SITE_URL?: string;
  /** Neon connection string for the restricted `worker` role. Never the owner role. */
  DATABASE_URL: string;
  TURNSTILE_SECRET: string;
  SCORE_QUEUE: Queue<{ submissionId: string; formId: string; notify: boolean }>;
  SUBMIT_LIMITER: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

const DUPLICATE_WINDOW_MS = 10 * 60_000;

/** Runs one parameterized statement and returns its rows. */
export type Query = <T>(text: string, params?: unknown[]) => Promise<T[]>;

/** Everything that is not SQL. Cloudflare bindings in production, simple stand-ins in local dev. */
export interface Ports {
  verifyTurnstile: Deps["verifyTurnstile"];
  rateLimit: Deps["rateLimit"];
  enqueue: Deps["enqueue"];
}

/** Production: Neon over HTTP. */
export const neonQuery = (env: Env): Query => {
  const sql = neon(env.DATABASE_URL);
  return <T>(text: string, params: unknown[] = []) => sql.query(text, params) as Promise<T[]>;
};

export function cloudflarePorts(env: Env): Ports {
  return {
    async verifyTurnstile(token, ip) {
      if (!token) return false;
      const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip });
      try {
        const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
        return ((await res.json()) as { success?: boolean }).success === true;
      } catch {
        return false;
      }
    },
    // The Cloudflare binding fixes limit and window in wrangler.toml; the arguments document intent.
    rateLimit: async (key) => (await env.SUBMIT_LIMITER.limit({ key })).success,
    enqueue: async (msg) => { await env.SCORE_QUEUE.send(msg); },
  };
}

export function makeDeps(q: Query, ports: Ports): Deps {
  return {
    async findForm(accessKey): Promise<FormRecord | null> {
      const rows = await q<{
        id: string; workspace_id: string; destination_verified: boolean; disabled: boolean;
        redirect_url: string | null; settings: { turnstile_required?: boolean; fields?: unknown; design?: unknown } | null; plan: FormRecord["plan"] | null;
      }>(
        `select f.id, f.workspace_id, f.destination_verified, f.disabled, f.redirect_url, f.settings, w.plan
           from forms f join workspaces w on w.id = f.workspace_id
          where f.access_key = $1 limit 1`,
        [accessKey],
      );
      const f = rows[0];
      if (!f) return null;
      return {
        id: f.id, workspaceId: f.workspace_id, plan: f.plan ?? "free",
        destinationVerified: f.destination_verified, disabled: f.disabled, redirectUrl: f.redirect_url,
        turnstileRequired: f.settings?.turnstile_required === true,
        fields: fieldsFromSettings(f.settings),
        design: designFromSettings(f.settings),
      };
    },

    async saveSubmission(s) {
      const rows = await q<{ id: string }>(
        `insert into submissions (form_id, workspace_id, fields, fields_hash, status, ip_hash)
         values ($1, $2, $3::jsonb, $4, $5, $6) returning id`,
        [s.formId, s.workspaceId, JSON.stringify(s.fields), s.fieldsHash, s.status, s.ipHash],
      );
      if (!rows[0]) throw new Error("no row returned");
      return { id: rows[0].id };
    },

    async incrementUsage(workspaceId, _metric) {
      const month = new Date().toISOString().slice(0, 8) + "01";
      await q(
        `insert into usage_counters (workspace_id, month, submissions) values ($1, $2, 1)
         on conflict (workspace_id, month) do update set submissions = usage_counters.submissions + 1`,
        [workspaceId, month],
      );
    },

    async isDuplicate(formId, fieldsHash) {
      const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
      const rows = await q(
        `select 1 from submissions where form_id = $1 and fields_hash = $2 and created_at >= $3 limit 1`,
        [formId, fieldsHash, since],
      );
      return rows.length > 0;
    },

    ...ports,
    hashIp: (ip) => sha256Hex(ip),
  };
}

export function makeWaitlistDeps(q: Query, ports: Pick<Ports, "rateLimit">): WaitlistDeps {
  return {
    rateLimit: ports.rateLimit,
    async addToWaitlist(email, plan) {
      try {
        await q("insert into waitlist (email, plan) values ($1, $2)", [email, plan]);
      } catch (e) {
        if ((e as { code?: string }).code !== "23505") throw e; // already listed: same outcome as a new signup
      }
    },
  };
}
