import { FORM_TEMPLATES } from "@formpilot/shared";
import { SITE } from "../seo";
import { copyOf, slugFor } from "./templateCopy";
import { faqFor, templateTitle } from "./TemplatePage";
import { LANDINGS } from "./landingCopy";

export type PageKind =
  | { kind: "home" } | { kind: "privacy" } | { kind: "terms" }
  | { kind: "templates" } | { kind: "template"; id: string } | { kind: "landing"; path: string };

export interface PageMeta { path: string; title: string; description: string; jsonLd?: unknown }

const trim = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const crumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${path}` })),
});
const faqLd = (qa: [string, string][]) => ({ "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

export function pageKind(path: string): PageKind {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/privacy") return { kind: "privacy" };
  if (p === "/terms") return { kind: "terms" };
  if (p === "/templates") return { kind: "templates" };
  if (LANDINGS.some((l) => l.path === p)) return { kind: "landing", path: p };
  const m = p.match(/^\/templates\/([a-z0-9-]+)$/);
  if (m) { const t = FORM_TEMPLATES.find((x) => slugFor(x.id) === m[1]); if (t) return { kind: "template", id: t.id }; }
  return { kind: "home" };
}

/** Every page the build prerenders, besides the home page and the legal pages. */
export function extraPages(): PageMeta[] {
  const list: PageMeta[] = [];
  list.push({
    path: "/templates",
    title: "Free form templates with AI lead scoring | Fillinn",
    description: trim(`${FORM_TEMPLATES.length} free form templates for enquiries, bookings, feedback, hiring and events. Every answer is saved, emailed to you and can be stamped warm, cold or spam.`, 155),
    jsonLd: { "@context": "https://schema.org", "@graph": [crumbs([["Home", "/"], ["Templates", "/templates"]]), { "@type": "CollectionPage", name: "Fillinn form templates", url: `${SITE}/templates`, hasPart: FORM_TEMPLATES.map((t) => ({ "@type": "WebPage", name: `${templateTitle(t)} template`, url: `${SITE}/templates/${slugFor(t.id)}` })) }] },
  });
  for (const l of LANDINGS) {
    list.push({ path: l.path, title: l.title, description: l.description, jsonLd: { "@context": "https://schema.org", "@graph": [crumbs([["Home", "/"], [l.h1.join(" "), l.path]]), faqLd(l.faq)] } });
  }
  for (const t of FORM_TEMPLATES) {
    const title = templateTitle(t);
    const url = `/templates/${slugFor(t.id)}`;
    list.push({
      path: url,
      title: `${title} template (free) | Fillinn`,
      description: trim(`${copyOf(t.id).intro.split(". ")[0]}. Free template: every answer is saved and emailed to you, and spam goes to a review folder.`, 155),
      jsonLd: { "@context": "https://schema.org", "@graph": [crumbs([["Home", "/"], ["Templates", "/templates"], [title, url]]), faqLd(faqFor(t))] },
    });
  }
  return list;
}
