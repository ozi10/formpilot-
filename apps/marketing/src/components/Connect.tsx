import { useState } from "react";
import { Check, Copy, KeyRound, ListChecks, PencilLine } from "lucide-react";
import { agentPrompt } from "@formpilot/shared/src/agent-prompt";
import { Button } from "./Button";
import { APP_URL, SIGNUP_URL } from "./app-url";

const Tok = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ color: c }}>{children}</span>;

function CopyPrompt() {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(agentPrompt(APP_URL)); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* clipboard blocked */ } }}
      className="inline-flex h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-[15px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] [@media(hover:hover)]:hover:bg-paper">
      {done ? <Check size={16} strokeWidth={1.75} className="text-accent" /> : <Copy size={16} strokeWidth={1.5} />}{done ? "Copied. Paste it into your agent" : "Copy prompt for your agent"}
    </button>
  );
}

export function Connect() {
  return (
    <section id="connect" className="border-t border-line">
      <div className="mx-auto max-w-[1100px] px-6 py-24">
        <div data-group className="max-w-[44rem]">
          <h2 className="text-[38px] leading-[1.05] md:text-[56px]">Let your AI assistant run your forms</h2>
          <p className="mt-6 text-[19px] leading-[29px] text-ink-2">Fillin ships an MCP server and a plain REST API. Ask Claude or Cursor to build a form, hand you the link, then tell you which leads are worth a reply.</p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <div data-group className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="font-mono text-[12px] text-ink-3">Your assistant, in chat</p>
            <div className="mt-4 space-y-3 text-[14px] leading-[22px]">
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-white">Make a quote request form for my roofing business and send leads to sam@harborroofing.com</p>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-card px-4 py-2.5 text-ink-2">
                <p>Created “Roof quote request” with 7 questions. I’ve emailed Sam a confirmation link.</p>
                <p className="mt-2 font-mono text-[12px] text-ink">fillin.so/f/Xk9…</p>
                <p className="mt-1 text-ink-3">Share it as a link, an embed or a QR code.</p>
              </div>
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-white">Any warm leads this week?</p>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-card px-4 py-2.5 text-ink-2">
                <p><span className="font-medium text-ink">2 warm.</span> Jordan Ellis, 88: storm damage, wants a quote before Friday. Priya Nair, 76: full replacement, budget stated.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div data-group className="overflow-hidden rounded-2xl border border-ink/10 bg-ink text-[13px] leading-[21px] text-white/80">
              <div className="flex h-11 items-center border-b border-white/10 px-5 font-mono text-[12px] text-white/50">MCP settings</div>
              <pre className="overflow-x-auto p-5 font-mono"><code>{`{
  `}<Tok c="#ffd2ad">"mcpServers"</Tok>{`: {
    `}<Tok c="#ffd2ad">"fillin"</Tok>{`: {
      `}<Tok c="#ffd2ad">"command"</Tok>{`: `}<Tok c="#9bd3a5">"npx"</Tok>{`,
      `}<Tok c="#ffd2ad">"args"</Tok>{`: [`}<Tok c="#9bd3a5">"-y"</Tok>{`, `}<Tok c="#9bd3a5">"fillin-mcp"</Tok>{`],
      `}<Tok c="#ffd2ad">"env"</Tok>{`: { `}<Tok c="#ffd2ad">"FILLIN_API_TOKEN"</Tok>{`: `}<Tok c="#9bd3a5">"fpk_…"</Tok>{` }
    }
  }
}`}</code></pre>
            </div>
            <ul data-group className="grid gap-3 rounded-2xl border border-ink/10 bg-white p-6 text-[14px] text-ink-2">
              {([[PencilLine, "Create and edit forms, questions and notification addresses"], [ListChecks, "Read leads with their score, label and reason"], [KeyRound, "Tokens act as you, live in your dashboard and can be revoked any time"]] as const).map(([I, t]) => (
                <li key={t} className="flex gap-3"><I size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent" />{t}</li>
              ))}
            </ul>
          </div>
        </div>

        <div data-group className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href={SIGNUP_URL}>Get an API token</Button>
          <CopyPrompt />
          <p className="flex items-center gap-2 text-[14px] text-ink-3"><Check size={16} strokeWidth={1.75} className="text-accent" />Prefer plain code? <span className="font-mono text-[13px] text-ink-2">POST /submit</span> works from anywhere.</p>
        </div>
      </div>
    </section>
  );
}
