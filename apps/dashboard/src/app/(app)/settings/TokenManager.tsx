"use client";
import { useState, useTransition } from "react";
import { CopyButton } from "@/components/Client";
import { Btn } from "@/components/ui";
import { createApiToken } from "./actions";

export function TokenManager({ base }: { base: string }) {
  const [name, setName] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      <form className="flex max-w-[480px] gap-2" onSubmit={(e) => { e.preventDefault(); setError(""); start(async () => { const r = await createApiToken(name); if (r.ok && r.token) { setToken(r.token); setName(""); } else setError(r.message ?? "Couldn’t create the token."); }); }}>
        <label className="sr-only" htmlFor="token-name">Token name</label>
        <input id="token-name" className="input" placeholder="Name, for example Claude on my laptop" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
        <Btn type="submit" loading={pending} loadingLabel="Creating">Create token</Btn>
      </form>
      {error && <p role="alert" className="text-[13px] text-warm">{error}</p>}
      {token && (
        <div className="max-w-[640px] rounded-xl border border-warm/40 bg-warm-soft/40 p-4">
          <p className="text-[14px] font-medium">Copy this token now. It is shown once.</p>
          <div className="mt-2 flex items-center gap-2"><code className="min-w-0 flex-1 break-all rounded-md bg-white px-2 py-1.5 font-mono text-[12px]">{token}</code><CopyButton text={token} /></div>
          <p className="mt-4 text-[14px] font-medium">Connector address for ChatGPT and Claude on the web</p>
          <p className="mt-1 text-[13px] text-ink-2">Paste it as a custom MCP connector. It contains your token, so treat it like a password.</p>
          <div className="mt-2 flex items-center gap-2"><code className="min-w-0 flex-1 break-all rounded-md bg-white px-2 py-1.5 font-mono text-[12px]">{`${base}/api/mcp?token=${token}`}</code><CopyButton text={`${base}/api/mcp?token=${token}`} /></div>
        </div>
      )}
    </div>
  );
}
