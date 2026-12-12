import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { pool } from "./db";

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const newToken = () => `fpk_${randomBytes(32).toString("base64url")}`;

export interface TokenCtx { userId: string; workspaceId: string; keyId: string }

/** Resolves `Authorization: Bearer fpk_...` to the member who created the token, or null. */
export async function authenticate(req: Request): Promise<TokenCtx | null> {
  const m = /^Bearer (fpk_[A-Za-z0-9_-]{20,})$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return null;
  const r = await pool.query<{ id: string; workspace_id: string; user_id: string | null }>(
    "update api_keys set last_used_at = now() where key_hash = $1 and revoked_at is null returning id, workspace_id, user_id", [hashToken(m[1]!)]);
  const row = r.rows[0];
  return row?.user_id ? { keyId: row.id, workspaceId: row.workspace_id, userId: row.user_id } : null;
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export const unauthorized = () => json({ error: "unauthorized", message: "Send Authorization: Bearer <token>. Create a token under API access in the dashboard." }, 401);
