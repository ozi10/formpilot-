"use server";
import { revalidatePath } from "next/cache";
import { hashToken, newToken } from "@/lib/apitoken";
import { withUser } from "@/lib/db";
import { isUuid } from "@/lib/forms";
import { requireCtx } from "@/lib/session";

/** Creates a token and returns it once. Only its hash is stored. */
export async function createApiToken(name: string): Promise<{ ok: boolean; token?: string; message?: string }> {
  const ctx = await requireCtx();
  const label = name.trim();
  if (label.length < 1 || label.length > 60) return { ok: false, message: "Give the token a name of 1 to 60 characters." };
  const token = newToken();
  const n = await withUser(ctx.userId, async (c) => {
    const have = (await c.query<{ n: number }>("select count(*)::int as n from api_keys where revoked_at is null")).rows[0]!.n;
    if (have >= 10) return null;
    await c.query("insert into api_keys (workspace_id, name, key_hash, user_id) values ($1,$2,$3,$4)", [ctx.workspaceId, label, hashToken(token), ctx.userId]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,'api_key.create',$3)", [ctx.workspaceId, ctx.userId, JSON.stringify({ name: label })]);
    return have;
  });
  if (n === null) return { ok: false, message: "You can have 10 active tokens. Revoke one first." };
  revalidatePath("/settings");
  return { ok: true, token };
}

export async function revokeApiToken(id: string): Promise<void> {
  const ctx = await requireCtx();
  if (!isUuid(id)) return;
  await withUser(ctx.userId, async (c) => {
    await c.query("update api_keys set revoked_at = now() where id = $1 and revoked_at is null", [id]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,'api_key.revoke',$3)", [ctx.workspaceId, ctx.userId, JSON.stringify({ key: id })]);
  });
  revalidatePath("/settings");
}
