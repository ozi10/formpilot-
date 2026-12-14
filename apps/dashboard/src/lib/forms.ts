import "server-only";
import { cache } from "react";
import { designFromSettings, fieldsFromSettings, leadEmailsFromSettings, scoringPausedFromSettings, type FormDesign, type LeadEmails, type FormField } from "@formpilot/shared";
import { withUser } from "./db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);

export interface FormRow {
  id: string; name: string; access_key: string; destination_email: string; destination_verified: boolean;
  criteria: string; redirect_url: string | null; disabled: boolean; scoringPaused: boolean; leadEmails: LeadEmails; created_at: Date; fields: FormField[]; design: FormDesign;
}
export interface FormSummary extends Omit<FormRow, "fields" | "design"> { total: number; this_month: number; last_at: Date | null }
export interface SubmissionRow {
  id: string; fields: Record<string, string>; label: "spam" | "warm" | "cold" | null; score: number | null;
  reason: string | null; status: string; created_at: Date;
}

export const listForms = (userId: string) =>
  withUser(userId, async (c) => (await c.query<FormSummary>(
    `select f.id, f.name, f.access_key, f.destination_email, f.destination_verified, f.criteria, f.redirect_url, f.disabled, coalesce(f.settings->>'scoringPaused' = 'true', false) as "scoringPaused", f.created_at,
            count(s.id)::int as total,
            (count(s.id) filter (where s.created_at >= date_trunc('month', now())))::int as this_month,
            max(s.created_at) as last_at
       from forms f left join submissions s on s.form_id = f.id
      group by f.id order by f.created_at desc`)).rows);

export const getForm = cache((userId: string, id: string) =>
  isUuid(id)
    ? withUser(userId, async (c) => {
        const r = (await c.query<Omit<FormRow, "fields" | "design"> & { settings: unknown }>(
          `select id, name, access_key, destination_email, destination_verified, criteria, redirect_url, disabled, created_at, settings from forms where id = $1`, [id])).rows[0];
        if (!r) return null;
        const { settings, ...rest } = r;
        return { ...rest, scoringPaused: scoringPausedFromSettings(settings), leadEmails: leadEmailsFromSettings(settings), fields: fieldsFromSettings(settings), design: designFromSettings(settings) } as FormRow;
      })
    : Promise.resolve(null));

export const PAGE_SIZE = 25;

export const listSubmissions = (userId: string, formId: string, filter: "all" | "spam", page: number) =>
  withUser(userId, async (c) => {
    const where = filter === "spam" ? "form_id = $1 and status = 'spam'" : "form_id = $1 and status <> 'spam'";
    const total = (await c.query<{ n: number }>(`select count(*)::int as n from submissions where ${where}`, [formId])).rows[0]!.n;
    const rows = (await c.query<SubmissionRow>(
      `select id, fields, label, score, reason, status, created_at from submissions where ${where} order by created_at desc limit $2 offset $3`,
      [formId, PAGE_SIZE, (page - 1) * PAGE_SIZE])).rows;
    const spam = (await c.query<{ n: number }>(`select count(*)::int as n from submissions where form_id = $1 and status = 'spam'`, [formId])).rows[0]!.n;
    return { rows, total, spam };
  });

export const exportRows = (userId: string, formId: string) =>
  withUser(userId, async (c) => (await c.query<{ created_at: string; status: string; label: string | null; score: number | null; fields: Record<string, string> }>(
    `select to_char(created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at, status, label, score, fields
       from submissions where form_id = $1 order by created_at desc limit 50000`, [formId])).rows);

export const monthUsage = (userId: string, workspaceId: string) =>
  withUser(userId, async (c) => (await c.query<{ submissions: number; ai_scores: number; criteria_scores: number; lead_emails: number }>(
    `select submissions, ai_scores, criteria_scores, lead_emails from usage_counters where workspace_id = $1 and month = date_trunc('month', now())::date`, [workspaceId])).rows[0] ?? { submissions: 0, ai_scores: 0, criteria_scores: 0, lead_emails: 0 });
