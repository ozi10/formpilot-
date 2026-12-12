import { ArrowUpRight } from "lucide-react";
import { Button } from "./Button";
import { SIGNUP_URL } from "./app-url";

const groups: { name: string; items: [string, string][] }[] = [
  { name: "Creators", items: [["Sell products online","order"], ["Grow your newsletter","newsletter"], ["Receive contact form messages","contact"]] },
  { name: "Product", items: [["Gather audience feedback","feedback"], ["Receive feature requests","feature"], ["Run user research","research"]] },
  { name: "Marketing", items: [["Generate leads","demo"], ["Register users for an event","event"], ["Measure customer satisfaction","feedback"]] },
  { name: "HR", items: [["Measure employee engagement","engagement"], ["Receive job applications","job"], ["Run exit surveys","exit"]] },
  { name: "Office", items: [["Organize team events","team_event"], ["Receive help desk tickets","support"], ["Collect internal suggestions","suggestions"]] },
  { name: "Personal", items: [["Create an online quiz","quiz"], ["Send an RSVP form","rsvp"], ["Organize a volunteer signup","volunteer"]] },
];

export function UseCases() {
  return (
    <section id="use-cases" className="border-t border-line">
      <div className="mx-auto max-w-[1100px] px-6 py-24">
        <div data-group className="mx-auto max-w-[40rem] text-center">
          <h2 className="text-[38px] leading-[1.05] md:text-[56px]">Made for whatever you collect</h2>
          <p className="mt-4 text-[17px] leading-[27px] text-ink-2">Start from scratch or pick a template. Every one is a starting point you can change question by question.</p>
        </div>
        <div data-group className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <div key={g.name} className="border-t border-ink/15 pt-5">
              <h3 className="display text-[24px]">{g.name}</h3>
              <ul className="mt-3 space-y-1">
                {g.items.map(([i, id]) => (
                  <li key={i}>
                    <a href={`${SIGNUP_URL}?template=${id}`} className="group -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[15px] text-ink-2 transition-colors duration-150 [@media(hover:hover)]:hover:bg-raised [@media(hover:hover)]:hover:text-ink">
                      {i}
                      <ArrowUpRight size={15} strokeWidth={1.5} className="shrink-0 text-ink-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center"><Button href={SIGNUP_URL} variant="ghost" arrow>Browse templates</Button></div>
      </div>
    </section>
  );
}
