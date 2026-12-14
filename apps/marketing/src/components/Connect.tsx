import { useState } from "react";
import { Check, Copy, KeyRound, ListChecks, PencilLine, Code2, Link2, QrCode } from "lucide-react";
import { agentPrompt } from "@formpilot/shared/src/agent-prompt";
import { APP_URL, SIGNUP_URL } from "./app-url";
import { Panel, Pill } from "./ui";
import { Qr } from "./Qr";

const Tok = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ color: c }}>{children}</span>;
const K = "#ffd23f", V = "#2fd598";

function CopyPrompt() {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(agentPrompt(APP_URL)); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* clipboard blocked */ } }}
      className={`pill ${done ? "bg-mint" : "bg-white"}`}>
      {done ? <Check size={18} strokeWidth={2.5} /> : <Copy size={18} strokeWidth={2.5} />}{done ? "Copied. Paste it into your agent" : "Copy prompt for your agent"}
    </button>
  );
}

export function Connect() {
  return (
    <section id="connect" className="border-t-[2.5px] border-ink bg-cold text-white">
      <div className="mx-auto max-w-[1180px] px-6 py-28">
        <h2 className="chonk text-[clamp(52px,8.5vw,124px)]">Let your AI<br /><span className="text-sun">run your forms</span></h2>
        <p className="mt-6 max-w-[40rem] text-[19px] text-white/85">Fillin ships an MCP server and a plain REST API. Ask Claude or Cursor to build a form, hand you the link, then tell you which leads are worth a reply.</p>

        <div className="mt-14 grid gap-8 lg:grid-cols-2 [&>*]:min-w-0">
          <div className="sticker rounded-2xl bg-white p-6 text-ink">
            <p className="font-mono text-[12px] text-ink-3">Your assistant, in chat</p>
            <div className="mt-4 space-y-3 text-[14px] leading-[22px]">
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-white">Make a quote request form for my roofing business and send leads to sam@harborroofing.com</p>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border-2 border-ink/10 bg-paper px-4 py-2.5 text-ink-2">
                <p>Created “Roof quote request” with 7 questions. I’ve emailed Sam a confirmation link.</p>
                <p className="mt-2 font-mono text-[12px] text-ink">app.fillinn.in/f/Xk9…</p>
                <p className="mt-1 text-ink-3">Share it as a link, an embed or a QR code.</p>
              </div>
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-white">Any warm leads this week?</p>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border-2 border-ink/10 bg-paper px-4 py-2.5 text-ink-2">
                <p><span className="font-semibold text-ink">2 warm.</span> Jordan Ellis, 88: storm damage, wants a quote before Friday. Priya Nair, 76: full replacement, budget stated.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <Panel className="text-[13px] leading-[21px]">
              <div className="flex h-11 items-center border-b border-white/10 px-5 font-mono text-[12px] text-white/50">MCP settings</div>
              <pre className="overflow-x-auto p-5 font-mono text-white/80"><code>{`{
  `}<Tok c={K}>"mcpServers"</Tok>{`: {
    `}<Tok c={K}>"fillin"</Tok>{`: {
      `}<Tok c={K}>"command"</Tok>{`: `}<Tok c={V}>"npx"</Tok>{`,
      `}<Tok c={K}>"args"</Tok>{`: [`}<Tok c={V}>"-y"</Tok>{`, `}<Tok c={V}>"fillin-mcp"</Tok>{`],
      `}<Tok c={K}>"env"</Tok>{`: { `}<Tok c={K}>"FILLIN_API_TOKEN"</Tok>{`: `}<Tok c={V}>"fpk_…"</Tok>{` }
    }
  }
}`}</code></pre>
            </Panel>
            <ul className="sticker grid gap-3 rounded-2xl bg-white p-6 text-[15px] text-ink-2">
              {([[PencilLine, "Create and edit forms, questions and notification addresses"], [ListChecks, "Read leads with their score, label and reason"], [KeyRound, "Tokens act as you, live in your dashboard and can be revoked any time"]] as const).map(([I, t]) => (
                <li key={t} className="flex gap-3"><I size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-cold" />{t}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Pill href={SIGNUP_URL} tone="sun" arrow>Get an API token</Pill>
          <CopyPrompt />
          <p className="text-[15px] text-white/85">Prefer plain code? <span className="font-mono text-[14px] text-white">POST /submit</span> works from anywhere.</p>
        </div>
      </div>
    </section>
  );
}

export function Channels() {
  const items = [
    { icon: Code2, t: "Embed it", d: "One script tag on any site: Webflow, WordPress, Framer, plain HTML.", r: "-2deg", bg: "bg-pink text-white", sub: "text-white/85" },
    { icon: Link2, t: "Link it", d: "A hosted page for your bio, a text or an email. No website needed.", r: "1.5deg", bg: "bg-mint", sub: "text-ink/75" },
    { icon: QrCode, t: "Print it", d: "A QR code for the counter, the flyer or the side of your van.", r: "-1deg", bg: "bg-white", sub: "text-ink-2", qr: true },
  ];
  return (
    <section className="border-t-[2.5px] border-ink bg-paper-2 py-28">
      <div className="mx-auto max-w-[1180px] px-6">
        <h2 className="chonk text-center text-[clamp(52px,8.5vw,124px)]">Leads come<br /><span className="text-grape">from anywhere</span></h2>
        <p className="mx-auto mt-6 max-w-[34rem] text-center text-[18px] text-ink-2">Same form, same inbox, same AI read. However people find you.</p>
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {items.map(({ icon: Icon, t, d, r, bg, sub, qr }) => (
            <div key={t} className={`sticker bob relative rounded-2xl p-7 ${bg}`} style={{ "--r": r, transform: `rotate(${r})` } as React.CSSProperties}>
              <Icon size={30} strokeWidth={2.25} />
              <h3 className="mt-4 font-chonk text-[30px] uppercase leading-none">{t}</h3>
              <p className={`mt-3 ${sub}`}>{d}</p>
              {qr && <Qr value={SIGNUP_URL} className="mt-4 size-20" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
