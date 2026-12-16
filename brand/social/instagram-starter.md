# Fillinn: Instagram starter kit (draft)

Handle: @fillinn.ai. Facts come from the site and `brand/listing/listing-doc.md`. No invented numbers, customers or quotes. Pro and Business are "coming soon", so posts only promise the Free plan.

Visual direction: the loud sticker look from the site. Ink text on orange (warm), pink and sun yellow, thick ink borders, chunky headline type, rotated lead cards with WARM / COLD / SPAM stamps.

## Bio (150 characters max)

Option A (139):
```
Forms that tell you who's warm.
AI stamps every lead warm, cold or spam.
Free forever. Made in India 🇮🇳
👇 Make a free form
```

Option B (124):
```
A form backend that sorts your leads for you.
Warm. Cold. Spam. You reply to the right people first.
```

Link: https://app.fillinn.in/signup (use a link-in-bio only if you add a second link later).
Name field: `Fillinn | AI form backend` (searchable).
Category: Software.
Profile photo: `brand/fillin-icon-512.png`.

Highlights to create: How it works, Spam, Setup, Free plan.

## Pillars

| Pillar | Share | Examples |
|---|---|---|
| Show the sort | 35% | Lead cards stamped warm / cold / spam |
| Small-business lead pain | 30% | Missed enquiries, spam inboxes, slow replies |
| Build in public | 20% | What shipped, what broke, India-built |
| How-to | 15% | Plain-English criteria, QR codes, embeds |

## Starter set: 9 posts

Post 1 to 3 are the pinned trio. Post one a day for the first week, then 3 a week.

### 1. Intro carousel (Demo Walkthrough, 6 slides): "Who's warm?"
1. **Who's warm?** (big headline, orange, a stamp)
2. Your contact form gets three kinds of messages.
3. Card: John Doe, "Need a 5-page website for my clinic. Budget ₹60,000, live by March." Stamp: WARM, 92/100.
4. Card: Jane Roe, "How much does a website cost? Just comparing options." Stamp: COLD, 31/100.
5. Card: SEO Rocket, "Buy backlinks and rank #1 on Google in 7 days!!!" Stamp: SPAM, 2/100.
6. Fillinn sorts them and puts the label in your email subject. Free plan, no card.

Caption:
```
Every form gets three kinds of messages: people ready to buy, people browsing, and spam. They all land in the same inbox and look the same.

Fillinn reads each submission, stamps it warm, cold or spam, and puts the label in the email subject. Spam goes to a review folder and never reaches you.

Unlimited forms and submissions on the free plan. Link in bio.
```
Hashtags (5): #smallbusiness #leadgeneration #webforms #indiefounder #madeinindia

### 2. Single image: the problem
Image: an inbox with 12 identical subject lines, one circled.
Text on image: "Which one is the customer?"
Caption:
```
If your contact form sends every enquiry as "New submission", the real customer sits between the spam and the "just browsing". Slow replies lose the sale. Sorting by hand costs time you don't have.
```

### 3. Reel script (15 s): "Watch it sort"
- 0-1s, text + voice: "Three messages just hit my form."
- 1-4s: three cards drop in, rotated, one by one.
- 4-9s: stamps slam on: WARM, COLD, SPAM. Sound hit on each.
- 9-13s: email preview, subject line starts with "[WARM]".
- 13-15s: "Reply to the right one first. Free, link in bio."
Captions on screen, 3 to 5 words a line.

### 4. Carousel (Hack List, 5 slides): 3 ways spam wastes your week
1. Fake SEO offers that look like enquiries.
2. Bots that fill every field.
3. Ads dressed as questions.
4. In Fillinn these go to a review folder and never reach your inbox.
5. Wrong label? Change it from the email in one click.

### 5. Single image: write the rules in plain English
Image: a text box reading `budget over ₹50,000, based in India, wants a website`.
Caption:
```
You decide what a good lead looks like, in your own words, per form. No scoring formulas. Paid plans score every submission against it. The free plan uses built-in rules: a real person with a clear need is warm, a vague one is cold, bots and ads are spam.
```

### 6. Reel script (20 s): "Form in 60 seconds"
- Hook: "I made a lead form faster than I made tea."
- Screen recording: pick one of the 24 templates, change a question, copy the link.
- Show the QR code version for a shop window.
- End: "Free plan. Link in bio."

### 7. Carousel (Problem-Proof, 5 slides): Who it's for
Freelancers, agencies, small shops, clinics, studios. One slide each use case, pulled from the UseCases section of the site. Last slide: signup.

### 8. Build-in-public image: "Email alerts are unlimited on every plan"
From the commit log: Free no longer has an email cap. Choose one email per lead, or a daily summary. Caption in the first person, one honest sentence on why you changed it (fill in the real reason).

### 9. Reel script (20 s): for developers
- Hook: "Your AI agent can read your leads."
- Show Claude or Cursor creating a form and reading leads through the Fillinn MCP server (only record what you have actually run).
- End: "REST API and MCP on the free plan." Verify that claim against the plan limits before posting.

## First reel scripts: next
Reels 3, 6 and 9 above. For production, set up a separate Remotion folder outside the repo (needs your approval). The sticker cards and stamps from `Hero.tsx` are the obvious reusable components.

## Before posting

- Item 8: add the real reason for the change.
- Item 9: confirm the MCP and API plan availability, then record a real demo.
- Name or founder photo: add if you want a personal angle (listing doc has founder name as TODO).

---

# Carousel slide copy (final)

Size 1080 x 1350. Slides: ink text on paper `#eeece7`, thick ink borders, chunky headline type (Bagel Fat One), body in a clean sans. Colors: warm `#ff5b14`, cold `#2a60ee`, pink `#ff4fa3`, sun `#ffd23f`, mint `#2fd598`. One idea per slide, headline at least 84px.

## Carousel 1: "Who's warm?" (post 1, 6 slides)

**Slide 1** (orange background)
- Headline: WHO'S WARM?
- Small: Swipe. Your form gets three kinds of messages.

**Slide 2**
- Headline: THREE MESSAGES. ONE INBOX.
- Body: A buyer, a browser and a bot all land in the same place and look the same.

**Slide 3** (card, WARM stamp)
- Card: John Doe. "Need a 5-page website for my clinic. Budget ₹60,000, live by March." Score 92/100.
- Caption line: Reply today.

**Slide 4** (card, COLD stamp)
- Card: Jane Roe. "How much does a website cost? Just comparing options." Score 31/100.
- Caption line: Reply when you have time.

**Slide 5** (card, SPAM stamp)
- Card: SEO Rocket. "Buy backlinks and rank #1 on Google in 7 days!!!" Score 2/100.
- Caption line: Never reaches your inbox.

**Slide 6** (sun yellow background)
- Headline: REPLY TO THE RIGHT ONE FIRST.
- Body: Fillinn stamps every lead and puts the label in your email subject.
- Button: Free. No card. Link in bio.
- Footer: @fillinn.ai

## Carousel 4: "3 ways spam wastes your week" (post 4, 5 slides)

**Slide 1** (pink background)
- Headline: 3 WAYS SPAM EATS YOUR WEEK
- Small: Swipe.

**Slide 2**
- Headline: 1. FAKE ENQUIRIES
- Body: "Buy backlinks and rank #1 on Google in 7 days!!!" It looks like a lead until you read it twice.

**Slide 3**
- Headline: 2. BOTS
- Body: They fill every field and hit send. You open each one to find out.

**Slide 4**
- Headline: 3. ADS IN DISGUISE
- Body: A "question" that is really a pitch for their service.

**Slide 5** (mint background)
- Headline: IN FILLIN, SPAM GOES TO A REVIEW FOLDER
- Body: You never get the email. Wrong call? Change the label from the email in one click.
- Button: Free. Link in bio.

## Carousel 7: "Made for whatever you collect" (post 7, 5 slides)

Pulled from the use-case groups on the site. Leads are the main story, but Fillinn is a general form backend, so show both.

**Slide 1** (cold blue background, white text)
- Headline: MADE FOR WHATEVER YOU COLLECT
- Small: Swipe for templates.

**Slide 2** (orange tag: Marketing)
- Headline: GENERATE LEADS
- Body: Enquiries, event registrations and satisfaction surveys. Warm ones come first.

**Slide 3** (pink tag: Creators)
- Headline: SELL AND GROW
- Body: Product orders, newsletter signups and a contact form that is not a black hole.

**Slide 4** (mint tag: HR and Office)
- Headline: HIRE AND RUN THE TEAM
- Body: Job applications, help desk tickets, exit surveys and team events.

**Slide 5** (sun background)
- Headline: START FROM A TEMPLATE
- Body: Change it question by question. Or start blank.
- Button: Free. Link in bio.

## Alt text (paste into Instagram's accessibility field)
- Carousel 1, slide 3 to 5: "A white lead card with a rotated stamp reading WARM, COLD or SPAM, and a score out of 100."
- Others: describe the headline text on the slide.

---

# Reel 1: "Watch it sort" (built)

- Project: `~/fillin-reels` (separate from the repo). Source: `src/WatchItSort.tsx`.
- Output: `~/fillin-reels/out/watch-it-sort.mp4` (1080 x 1920, 30 fps, 15 s, silent).
- Beats: 0-1 s hook. 1-4 s three cards drop in. 4-9 s stamps land warm, cold, spam, then the spam card slides off. 9-13 s the email subject shows `[WARM] New lead from John Doe`. 13-15 s outro with the free plan and handle.
- Add before posting: a trending or royalty-free track inside Instagram, plus a sound hit on each stamp (frames 140, 175, 210).
- Post caption: "Three messages. Three labels. Reply to the warm one first. Free plan, link in bio." Hashtags: #smallbusiness #leadgeneration #webforms #indiefounder #madeinindia

---

# Carousel 1 caption and tags (final)

```
Every form gets three kinds of messages. Someone ready to buy, someone just browsing, and spam. They all land in the same inbox and look the same.

Fillinn reads each submission and stamps it warm, cold or spam. The label shows up in the subject of your email, so you know who to answer first. Spam goes to a review folder and never reaches you.

Unlimited forms and submissions on the free plan, with 50 AI-scored leads a month. No card needed. Link in bio.

Which one is sitting in your inbox right now: a John Doe or an SEO Rocket?
```

Hashtags (5, post as the last line of the caption or the first comment):
```
#smallbusiness #leadgeneration #webdesign #freelancer #madeinindia
```

Alternates to rotate on later posts: #webforms #contactform #agencylife #indiefounder #buildinpublic #saas

Tags: tag no accounts on this first post. Add location "India" if you want local reach. Alt text for slides 3 to 5 is in the alt text section above.

---

# Reel 2: "Freelancer, client contact form" (voiceover)

Project file: `~/fillin-reels/src/FreelancerReel.tsx`. Silent preview: `~/Desktop/fillin-instagram/freelancer-reel-silent.mp4` (29 s). The client ("Bright Smile Dental") is an example and is labelled as one on screen. This is a how-to, not a customer story.

Voiceover script (one line per scene):
1. You built your client a website. Now their contact form is a mess.
2. Real enquiries, price shoppers and spam all arrive as the same email.
3. Point the form at Fillinn instead.
4. It reads every submission and stamps it warm, cold or spam.
5. The label goes in the email subject, so your client answers the warm ones first.
6. Spam goes to a review folder. They never see it.
7. Free plan. Unlimited forms. No card. Link in bio.

To add the voice: save the audio as `~/fillin-reels/public/voiceover.mp3`, set `hasVoice` to true in `Root.tsx`, and adjust each line's `frames` in `LINES` to match the audio.
