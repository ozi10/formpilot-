# sentry.io/welcome: Design Map and Taste DNA

Captured 2026-12-14 at 1440×900 from https://sentry.io/welcome/ (single page).

## Design Map

| Token | Value | Evidence |
|---|---|---|
| Page background | `#efefef` | 76% of measured surface area |
| Ink | `#191919` (text), `#000000` (shadows, display) | 176 text nodes in #191919 |
| Muted display | `#c9c9c9` | inactive words in the "Catch it. Fix it." marquee |
| Product panels | `#181225` (deep violet black) | 10% of area, every product screenshot |
| Accent: pink | `#ff4bc1` | primary CTA fill, mascot, chart bars |
| Accent: yellow | `#fabd01` | secondary CTA ("Talk to a human") |
| Accent: lime | `#a3e81c` | footer card, keycaps; under 1% of area |
| Accent: violet | about `#8a6cff` | product-frame bezels, keyboard |
| Display face | WonkyChonk (custom), uppercase, about 187px, line-height 0.9 | 424 nodes; hero, section heads, footer "FIX IT" |
| Text face | Rubik 16 to 18px; headings in Rubik 700 at 30px | 2284 nodes |
| Mono | ui-monospace or IBM Plex Mono, inside product shots only | 32 nodes |
| Buttons | pill (999px), uppercase Rubik 700 14px, +0.7px tracking, hard black offset shadow of about 6px, no blur | every CTA |
| Panels | 16px radius, 2px black outline, hard offset shadow of about 8px | product screenshots |
| Layout | 1100px content column; feature rows alternate a 60/40 split | feature section |

## Taste DNA

1. **One loud typeface and everything else quiet.** *Trigger:* a crowded developer-tool market where every hero is the same "X for Y" in a neutral sans. *Decision:* a single wobbly, ultra-heavy display face at about 187px for the slogans, set against plain Rubik body copy on flat grey. *Reason:* the type is the illustration. It makes the page instantly recognisable without needing a photo. *Evidence:* "QUIT BUGGIN'", "CATCH IT.", "FIX IT" are all display; nothing else on the page goes above 30px.

2. **Hard shadows, no blur.** *Trigger:* soft drop shadows read as generic SaaS. *Decision:* every button and panel gets a solid black offset shadow with zero blur, like a sticker or a risograph print. *Reason:* depth becomes graphic, not photographic, and matches the cartoon art. *Evidence:* pill CTAs and the dark product frames all share the same offset black shadow.

3. **Colour lives in small objects, not surfaces (restraint).** *Trigger:* a palette of four neon accents could easily flood the page. *Decision:* surfaces stay `#efefef` grey and black; the pink, yellow and lime appear only in buttons, mascots and chart bars, each under 1% of the area. *Rejected:* full-bleed colour sections and gradient heroes. *Reason:* the neon reads as loud precisely because the rest is quiet. *Evidence:* the accent area totals under 2%.

4. **Real product, framed like a sticker.** *Trigger:* abstract feature icons say nothing. *Decision:* each feature row shows a dark, real-looking product screen inside a black-outlined frame with a hard shadow, next to a self-deprecating headline ("You didn't read the diff. We're not judging."). *Reason:* jokes earn attention, and the product shot earns trust straight after. *Evidence:* every feature row alternates panel and copy with the same frame treatment.
