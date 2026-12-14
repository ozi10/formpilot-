import { ArrowUpRight } from "lucide-react";
import { SIGNUP_URL } from "./app-url";
import { Pill } from "./ui";

const groups: { name: string; tone: string; items: [string, string][] }[] = [
  { name: "Creators", tone: "bg-pink text-white", items: [["Sell products online", "order"], ["Grow your newsletter", "newsletter"], ["Receive contact form messages", "contact"]] },
  { name: "Product", tone: "bg-cold text-white", items: [["Gather audience feedback", "feedback"], ["Receive feature requests", "feature"], ["Run user research", "research"]] },
  { name: "Marketing", tone: "bg-warm text-white", items: [["Generate leads", "demo"], ["Register users for an event", "event"], ["Measure customer satisfaction", "feedback"]] },
  { name: "HR", tone: "bg-mint", items: [["Measure employee engagement", "engagement"], ["Receive job applications", "job"], ["Run exit surveys", "exit"]] },
  { name: "Office", tone: "bg-sun", items: [["Organize team events", "team_event"], ["Receive help desk tickets", "support"], ["Collect internal suggestions", "suggestions"]] },
  { name: "Personal", tone: "bg-grape text-white", items: [["Create an online quiz", "quiz"], ["Send an RSVP form", "rsvp"], ["Organize a volunteer signup", "volunteer"]] },
];

export function UseCases() {
  return (
    <section id="use-cases" className="border-t-[2.5px] border-ink">
      <div className="mx-auto max-w-[1180px] px-6 py-28">
        <h2 className="chonk text-[clamp(52px,8.5vw,124px)]">Made for whatever<br /><span className="text-cold">you collect</span></h2>
        <p className="mt-6 max-w-[36rem] text-[18px] text-ink-2">Start from scratch or pick a template. Every one is a starting point you can change question by question.</p>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <div key={g.name} className="sticker overflow-hidden rounded-2xl bg-white">
              <h3 className={`border-b-[2.5px] border-ink px-5 py-3 font-chonk text-[26px] uppercase ${g.tone}`}>{g.name}</h3>
              <ul className="p-2">
                {g.items.map(([i, id]) => (
                  <li key={i}>
                    <a href={`${SIGNUP_URL}?template=${id}`} className="group flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors duration-150 [@media(hover:hover)]:hover:bg-paper">
                      {i}<ArrowUpRight size={17} strokeWidth={2.25} className="shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14"><Pill href={SIGNUP_URL} tone="ink" arrow>Browse templates</Pill></div>
      </div>
    </section>
  );
}
