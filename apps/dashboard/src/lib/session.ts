import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, createWorkspaceFor } from "./auth";
import { withUser } from "./db";
import type { PlanId } from "@formpilot/shared";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export interface Ctx { userId: string; name: string; email: string; emailVerified: boolean; workspaceId: string; workspaceName: string; plan: PlanId }

/** The signed-in user and their workspace, or a redirect to /login. */
export const requireCtx = cache(async (): Promise<Ctx> => {
  const session = await getSession();
  if (!session) redirect("/login");
  const { user } = session;
  const read = () => withUser(user.id, async (c) => (await c.query<{ id: string; name: string; plan: PlanId }>("select id, name, plan from workspaces order by created_at limit 1")).rows[0]);
  let ws = await read();
  if (!ws) { await createWorkspaceFor(user.id, user.name || "My"); ws = await read(); }
  if (!ws) throw new Error("workspace missing");
  return { userId: user.id, name: user.name, email: user.email, emailVerified: user.emailVerified === true, workspaceId: ws.id, workspaceName: ws.name, plan: ws.plan };
});
