import { API_URL } from "./api-url";
import { Panel, Stamp, type Label } from "./ui";

const Tok = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ color: c }}>{children}</span>;
const TAG = "#9a95a6", KEY = "#ffd23f";

const steps: [string, string, string][] = [
  ["Create a form", "Verify your email once and get an access key.", "bg-cold text-white"],
  ["Point your form at us", "A plain HTML form or a fetch call, form-encoded or JSON.", "bg-pink"],
  ["Read your inbox top down", "The best leads arrive first, with the reason beside the score.", "bg-mint"],
];

export function Setup() {
  return (
    <section id="how" className="border-t-[2.5px] border-ink bg-sun">
      <div className="mx-auto max-w-[1180px] px-6 py-28">
        <h2 className="chonk text-[clamp(52px,8.5vw,124px)]">Paste a form.<br />That’s the setup</h2>
        <p className="mt-6 max-w-[36rem] text-[18px] font-medium">No server code. Your destination email stays on our side and never appears in your HTML. The access key is public by design.</p>

        <div className="mt-14 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14 [&>*]:min-w-0">
          <ol className="space-y-5">
            {steps.map(([t, d, c], i) => (
              <li key={t} className="sticker-sm flex gap-4 rounded-2xl bg-white p-5">
                <span className={`sticker-sm grid size-11 shrink-0 place-items-center rounded-full font-chonk text-[20px] ${c}`}>{i + 1}</span>
                <div><p className="font-bold">{t}</p><p className="text-ink-2">{d}</p></div>
              </li>
            ))}
          </ol>
          <Panel>
            <div className="flex h-11 items-center border-b border-white/10 px-5 font-mono text-[12px] text-white/50">contact.html</div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[22px]"><code>
<Tok c={TAG}>{`<form action="${API_URL}/submit" method="POST">`}</Tok>{"\n"}
{"  "}<Tok c={TAG}>{`<input type="hidden" name="access_key" value=`}</Tok><Tok c={KEY}>{`"YOUR_ACCESS_KEY"`}</Tok><Tok c={TAG}>{`>`}</Tok>{"\n"}
{"  "}<Tok c={TAG}>{`<input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">`}</Tok>{"\n"}
{"  "}<Tok c={TAG}>{`<input type="text" name="name" required>`}</Tok>{"\n"}
{"  "}<Tok c={TAG}>{`<input type="email" name="email" required>`}</Tok>{"\n"}
{"  "}<Tok c={TAG}>{`<textarea name="message"></textarea>`}</Tok>{"\n"}
{"  "}<Tok c={TAG}>{`<button type="submit">Send</button>`}</Tok>{"\n"}
<Tok c={TAG}>{`</form>`}</Tok>
            </code></pre>
          </Panel>
        </div>
      </div>
      <Triage />
    </section>
  );
}

function Triage() {
  const rows: [Label, string][] = [["warm", "Reply today"], ["cold", "Reply when you can"], ["spam", "Held in a review folder, never deleted"]];
  return (
    <div className="border-t-[2.5px] border-ink bg-ink text-white">
      <div className="mx-auto grid max-w-[1180px] gap-14 px-6 py-28 lg:grid-cols-[7fr_5fr]">
        <div className="sticker relative rounded-2xl bg-white text-ink" style={{ boxShadow: "7px 7px 0 var(--color-pink)", borderColor: "var(--color-pink)" }}>
          <span className="absolute -top-5 right-6"><Stamp label="warm" className="!text-[24px]" /></span>
          <dl className="grid grid-cols-[76px_1fr] gap-x-4 gap-y-2 border-b-2 border-ink/10 px-6 py-5 text-[14px]">
            <dt className="text-ink-3">From</dt><dd>Fillinn &lt;notifications@fillinn.in&gt;</dd>
            <dt className="text-ink-3">Reply-To</dt><dd>jordan@ellisdesign.co</dd>
            <dt className="text-ink-3">Subject</dt><dd className="font-semibold"><span className="text-warm-ink">[WARM]</span> New lead from Jordan</dd>
          </dl>
          <div className="px-6 py-6">
            <div className="flex items-baseline justify-between"><span className="text-[13px] text-ink-3">Score</span><span className="font-chonk text-[40px] leading-none text-warm tnum">91</span></div>
            <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper"><div className="h-full w-[91%] bg-warm" /></div>
            <p className="mt-5 text-[15px] font-medium">States a project size, a deadline and asks for a quote.</p>
            <hr className="my-5 border-ink/10" />
            <p className="text-[14px] text-ink-2">Need a quote for a 12-page site, launch in March. We have the copy ready and a budget set aside.</p>
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <h2 className="chonk text-[clamp(44px,6vw,84px)]">The email says <span className="text-pink">whether to open it</span></h2>
          <p className="mt-6 text-[18px] text-white/75">Your visitor’s address goes in Reply-To, so answering is one click. The score and a one-line reason sit at the top. Scoring can pause or fail; the lead is already saved and your email still goes out.</p>
          <dl className="mt-8 space-y-3">
            {rows.map(([l, d]) => (
              <div key={l} className="flex items-center justify-between gap-4 rounded-xl border-2 border-white/15 px-4 py-3">
                <dt><Stamp label={l} className="!rotate-0" /></dt><dd className="text-right text-white/75">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
