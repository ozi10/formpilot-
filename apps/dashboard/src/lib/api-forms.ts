import "server-only";
import { embedSnippet } from "./snippets";
import type { FormRow } from "./forms";
import { hostedUrl } from "./hosted";

const apiBase = () => (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787").replace(/\/$/, "");

/** What a client needs to share a form: the stand-alone page and the one-line embed. */
export const shareInfo = (accessKey: string) => ({
  hosted_url: hostedUrl(accessKey),
  embed_snippet: embedSnippet(accessKey, apiBase()),
  submit_url: `${apiBase()}/submit`,
  access_key: accessKey,
});

export const formJson = (f: Pick<FormRow, "id" | "name" | "destination_email" | "destination_verified" | "criteria" | "disabled" | "scoringPaused" | "access_key" | "created_at">) => ({
  id: f.id, name: f.name, destination_email: f.destination_email, destination_verified: f.destination_verified,
  scoring_criteria: f.criteria, disabled: f.disabled, scoring_paused: f.scoringPaused, created_at: f.created_at, ...shareInfo(f.access_key),
});
