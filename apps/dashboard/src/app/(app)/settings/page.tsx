import type { Metadata } from "next";
import { withUser } from "@/lib/db";
import { requireCtx } from "@/lib/session";
import { agentPrompt } from "@formpilot/shared";
import { ConfirmButton, CopyButton } from "@/components/Client";
import { revokeApiToken } from "./actions";
import { TokenManager } from "./TokenManager";

export const metadata: Metadata = { title: "API access" };

const BASE = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
const PROMPT = agentPrompt(BASE);
const when = (d: Date | null) => (d ? new Date(d).toLocaleDateString("en-US", { dateStyle: "medium" }) : "Never");

export default async function Page() {
  const ctx = await requireCtx();
  const keys = await withUser(ctx.userId, async (c) => (await c.query<{ id: string; name: string; created_at: Date; last_used_at: Date | null }>(
    "select id, name, created_at, last_used_at from api_keys where revoked_at is null order by created_at desc")).rows);
  return (
    <div className="max-w-[720px] space-y-10">
      <div>
        <h1 className="text-[28px] leading-[1.15] tracking-[-0.02em]">API access</h1>
        <p className="mt-2 text-[15px] text-ink-2">Tokens let scripts and AI assistants create forms and read leads in your workspace. A token can do what you can do, so keep it private and revoke it if it leaks.</p>
      </div>
      <section className="space-y-4"><h2 className="text-[16px]">Create a token</h2><TokenManager base={BASE} /></section>
      <section className="space-y-3">
        <h2 className="text-[16px]">Active tokens</h2>
        {keys.length === 0 ? <p className="text-[14px] text-ink-2">No tokens yet.</p> : (
          <ul className="border-y border-line">
            {keys.map((k, i) => (
              <li key={k.id} className={`flex items-center justify-between gap-4 py-3 ${i > 0 ? "border-t border-line" : ""}`}>
                <div className="min-w-0"><p className="truncate font-medium">{k.name}</p><p className="text-[13px] text-ink-3">Created {when(k.created_at)} · Last used {when(k.last_used_at)}</p></div>
                <ConfirmButton action={revokeApiToken.bind(null, k.id)} confirmLabel="Revoke token">Revoke</ConfirmButton>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-3 border-t border-line pt-8">
        <div className="flex items-start justify-between gap-4">
          <div><h2 className="text-[16px]">Let your AI agent build the form</h2><p className="mt-1 text-[14px] text-ink-2">Copy this prompt and paste it into Claude, ChatGPT, Cursor or any agent. It connects to Fillin, asks what you need, builds the form and publishes it the way you choose.</p></div>
          <CopyButton text={PROMPT} label="Copy prompt" />
        </div>
        <details className="rounded-xl border border-line bg-card">
          <summary className="cursor-pointer px-4 py-3 text-[13px] text-ink-2">Read the prompt</summary>
          <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap border-t border-line p-4 font-mono text-[12px] leading-5 text-ink-2">{PROMPT}</pre>
        </details>
      </section>
      <section className="space-y-3 border-t border-line pt-8">
        <h2 className="text-[16px]">Use it with Claude Desktop, Cursor or any local MCP client</h2>
        <p className="text-[14px] text-ink-2">Add this to the client’s MCP settings. Replace the token with yours. For ChatGPT or Claude on the web, use the connector address shown when you create a token.</p>
        <pre className="overflow-x-auto rounded-xl border border-line bg-white p-4 font-mono text-[12px] leading-5">{`{
  "mcpServers": {
    "fillin": {
      "command": "npx",
      "args": ["-y", "fillin-mcp"],
      "env": { "FILLIN_API_TOKEN": "fpk_...", "FILLIN_BASE_URL": "${BASE}" }
    }
  }
}`}</pre>
        <p className="text-[14px] text-ink-2">Or call the REST API directly: <code className="rounded bg-raised px-1.5 py-0.5 font-mono text-[12px]">GET {BASE}/api/v1/forms</code> with <code className="rounded bg-raised px-1.5 py-0.5 font-mono text-[12px]">Authorization: Bearer fpk_...</code></p>
      </section>
    </div>
  );
}
