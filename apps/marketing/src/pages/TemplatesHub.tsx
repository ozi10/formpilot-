import { FORM_TEMPLATES } from "@formpilot/shared";
import { SIGNUP_URL } from "../components/app-url";
import { Pill } from "../components/ui";
import { Crumbs, Shell } from "./Shell";
import { templateTitle, templateUrl } from "./TemplatePage";

export function TemplatesHub() {
  const groups = [...new Set(FORM_TEMPLATES.map((t) => t.group))];
  return (
    <Shell>
      <div className="mx-auto max-w-[1180px] px-6 py-14 md:py-20">
        <Crumbs items={[["Home", "/"], ["Templates"]]} />
        <h1 className="chonk mt-8 text-[clamp(44px,8vw,96px)]">Free form <span className="text-warm">templates</span></h1>
        <p className="mt-6 max-w-[40rem] text-[19px] text-ink-2">{FORM_TEMPLATES.length} ready-made forms for enquiries, bookings, feedback, hiring and events. Pick one, change the wording, and share a link or paste it on your site. Every answer is saved and emailed to you, and Fillinn can stamp each lead warm, cold or spam.</p>
        <div className="mt-8"><Pill href={SIGNUP_URL} tone="warm" arrow>Make a free form</Pill></div>
        {groups.map((g) => (
          <section key={g} className="mt-14">
            <h2 className="text-[24px] font-bold">{g}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FORM_TEMPLATES.filter((t) => t.group === g).map((t) => (
                <li key={t.id}><a href={templateUrl(t)} className="sticker-sm block h-full rounded-2xl bg-white p-5 [@media(hover:hover)]:hover:bg-sun"><span className="block text-[19px] font-bold">{templateTitle(t)}</span><span className="mt-1 block text-[15px] text-ink-2">{t.blurb}</span></a></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Shell>
  );
}
