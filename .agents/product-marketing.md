# Product Marketing Context

**Document version:** v1 (auto-drafted from the repo, not yet reviewed by the founder)
**Last updated:** 2026-12-14
Anything marked TODO needs the founder. Nothing here is invented: facts come from the site copy, `packages/shared/src/limits.ts` and `brand/listing/listing-doc.md`.

## Product Overview
**One-liner:** A form backend that saves every submission, scores it warm, cold or spam with AI, and emails it to you with the label in the subject.
**What it does:** Point an HTML form (or a hosted Fillinn form, from 24 templates) at Fillinn. Every submission is saved and read by an AI model, given a label, a score and a one-line reason, and emailed to you. Spam goes to a review folder and is never emailed. You can write per-form criteria in plain words ("budget over ₹50,000, based in India, wants a website"). REST API and an MCP server let Claude or Cursor create forms and read leads. QR codes for each hosted form.
**Product category:** Form backend / lead capture with AI lead scoring. People would search "form backend", "contact form to email", "contact form spam filter".
**Product type:** SaaS, self-serve.
**Business model:** Free forever plan (unlimited forms and submissions, 50 AI-scored leads a month, 5 custom-criteria scored leads a month, 1 notification recipient, 30 days history, small "Powered by Fillinn" link). Pro from ₹399/month ("coming soon"): 2,000 scored leads, unlimited custom criteria, 5 recipients, 1 year history, no branding. Business ₹1,499/month (coming soon). Pricing is set in INR; USD, EUR, SAR, JPY are approximate.

## Target Audience
**Target companies:** Small businesses, agencies and freelancers who collect enquiries through web forms. Based in India first; the site shows USD/EUR/SAR/JPY too.
**Decision-makers:** The owner or the freelancer/agency who builds the site for a client.
**Primary use case:** Know which enquiry to answer first, and keep spam out of the inbox.
**Jobs to be done:**
- Get every enquiry from a website form without losing any.
- Tell the real buyer from the browser and the bot without reading all of them.
- Give a client a contact form that works without building a backend.
**Use cases (from the site):** generate leads, contact forms, job applications, event registration, newsletter signup, feedback and surveys, help desk tickets, RSVP, quizzes.

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---|---|---|---|
| Small business owner | Not missing a real customer | Inbox full of spam and "just looking" | Warm leads first, spam never emailed |
| Freelance web designer or agency | Shipping client sites fast, looking good to the client | Contact forms need a backend; clients complain about spam | One form link, labels in the email subject, a branded-free option on Pro |
| Developer using Claude or Cursor | Automation | Wiring forms by hand | REST API and MCP server |
TODO: confirm which of these three the founder wants to lead with. The site speaks mostly to the first two.

## Problems & Pain Points
**Core problem:** Every form submission looks the same in the inbox, so real enquiries are buried among spam and low-intent messages.
**Why alternatives fall short:** TODO (founder: what do you see when people use Formspree, Google Forms, Getform or Netlify Forms?).
**What it costs them:** Slow replies to real buyers, time spent reading spam.
**Emotional tension:** Fear of missing the one real enquiry.

## Competitive Landscape
**Direct:** TODO to verify with current pricing and features before any public comparison: Formspree, Getform, Basin, Web3Forms, Formcarry.
**Secondary:** Google Forms, Typeform, Jotform, Tally (form builders, different job).
**Indirect:** A plain `mailto:` link, a WordPress contact plugin, reading every email by hand.
Do not publish comparison claims until each competitor's pricing and features are checked on their own site (see the `competitor-profiling` skill).

## Differentiation
- AI label (warm / cold / spam) with score and a one-line reason, in the email subject.
- Per-form criteria written in plain English.
- Spam goes to a review folder, never deleted, never emailed.
- Unlimited forms and submissions on every plan; only AI scoring is capped.
- Built-in MCP server and REST API.
- Built in India, with INR pricing.
TODO: confirm which of these competitors do not offer, before claiming "only".

## Objections & Anti-Personas
**Objections (from the FAQ):** What if a real lead is marked spam? (never deleted, only high-confidence filtered, labels editable.) Does scoring slow my visitors? (a couple of seconds.) Who reads my submissions? (Groq-hosted open model, listed as a subprocessor.) What happens at the limit? (still saved and emailed, only scoring pauses.)
**Anti-personas:** TODO. Probably high-volume enterprise forms that need SOC 2 or EU data processing (Business tier, "soon").

## Switching Dynamics
**Push:** spam, missed enquiries. **Pull:** labels in the subject, free plan. **Habit:** existing form plugin or Formspree. **Anxiety:** a real lead tagged as spam; sending lead data to an AI model. TODO: confirm with real users.

## Customer Language
TODO: no verbatim customer language yet. Collect it from the first 10 conversations. Terms used on the site: "warm / cold / spam", "who's warm?", "reply first".

## Brand Values
Candidate values for the founder to confirm (never invent the cost): TODO.

## Brand Voice
Loud, plain, a little playful. Short sentences, concrete examples (₹50,000, "SEO Rocket"). Visual: ink outlines, orange/pink/sun yellow stickers, WARM / COLD / SPAM stamps. Words to use: warm, cold, spam, lead, reply first. Avoid: "AI-powered", "revolutionary", "seamless".
Handle: @fillinn.ai on Instagram.

## Proof Points
None yet: no customers, no testimonials, no usage numbers. Do not cite any. TODO: collect from the first users.

## Goals
**Primary:** first 100 free sign-ups, then first paying Pro customers (Pro is not live yet, so the near-term goal is sign-ups and active forms).
**Key conversion action:** Make a free form (https://app.fillinn.in/signup).
**Current metrics:** domain registered 2026-12-13; Google has not indexed the site yet (`site:fillinn.in` returned nothing on 2026-12-14).

## Learnings
(empty)
