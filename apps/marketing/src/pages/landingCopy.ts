import { API_URL } from "../components/api-url";

export interface Landing {
  path: string; title: string; description: string; h1: [string, string]; intro: string;
  sections: { h: string; p: string }[]; code: { file: string; body: string }; faq: [string, string][];
}

const FORM = `<form action="${API_URL}/submit" method="POST">
  <input type="hidden" name="access_key" value="YOUR_ACCESS_KEY">
  <input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">
  <input type="text" name="name" required>
  <input type="email" name="email" required>
  <textarea name="message"></textarea>
  <button type="submit">Send</button>
</form>`;

export const LANDINGS: Landing[] = [
  {
    path: "/form-backend",
    title: "Form backend for any website, free | Fillinn",
    description: "A form backend that receives your HTML form, saves every answer, emails you and tells warm leads from spam. Free plan, no server code.",
    h1: ["Form backend", "for any website"],
    intro: "A form backend is the part of a form that receives the answers, stores them and sends them where they need to go. Fillinn gives your own HTML form one, with no server to run: point the form at a URL and every submission is saved, emailed to you and scored warm, cold or spam.",
    sections: [
      { h: "What a form backend does", p: "A plain HTML form can show fields, but it cannot save anything or send an email. A form backend accepts the POST request, checks it, stores the answer, and notifies you. Fillinn also keeps spam in a review folder instead of deleting it, so a real enquiry is never lost." },
      { h: "What you get on the free plan", p: "Unlimited forms and unlimited submissions, email alerts, a dashboard with every answer, and AI scoring on the first 50 leads a month. Free forms carry a small \"Powered by Fillinn\" link." },
      { h: "Works with any site", p: "Static sites, WordPress, Webflow, Next.js, plain HTML. If it can send a POST request, it works. The address your answers are emailed to is stored on our side, so it never appears in your page source." },
      { h: "Why scoring matters", p: "Most form backends only forward the email. Fillinn reads each submission against a rule you write for what a good lead looks like, stamps it warm, cold or spam, and adds a one-line reason, so you reply to the right people first." },
    ],
    code: { file: "contact.html", body: FORM },
    faq: [
      ["What is a form backend?", "A form backend is a service that receives the data from your website's form, stores it and sends it to you, so you do not have to write or host server code."],
      ["Is Fillinn's form backend free?", "Yes. The free plan has unlimited forms and submissions. AI scoring covers 50 leads a month; after that submissions are still saved and emailed, just without a score."],
      ["Do I need to know how to code?", "Only enough to paste a form into a page. You can also share a hosted form link or QR code and skip the code entirely."],
    ],
  },
  {
    path: "/html-form-to-email",
    title: "Send an HTML form to email, no server code | Fillinn",
    description: "How to send an HTML contact form to your email without PHP or a server: paste one form, get every answer by email and in a dashboard.",
    h1: ["HTML form to email", "without a server"],
    intro: "An HTML form cannot send email on its own, and the old mailto trick opens the visitor's mail app instead. The simple fix is to post the form to a service that emails you. Here is the whole setup with Fillinn.",
    sections: [
      { h: "Step 1: make a form and copy your access key", p: "Sign up free, create a form, and copy its access key. Keys are public by design, so it is safe to leave in your page." },
      { h: "Step 2: paste the form", p: "Use the code on this page. Set the action to the submit address and keep the hidden access key field. Add any other fields you want; every named field is saved." },
      { h: "Step 3: receive the answers", p: "Each submission arrives by email and appears in your dashboard. Spam is held in a review folder, never deleted, and each real lead is marked warm or cold with a one-line reason." },
    ],
    code: { file: "contact.html", body: FORM },
    faq: [
      ["Can an HTML form send email without PHP?", "Not by itself. Post the form to a form backend such as Fillinn, which sends the email for you, so no PHP or server is needed."],
      ["Why not use mailto?", "A mailto link only opens the visitor's own mail program, so many people never send anything and you cannot store or filter the answers."],
      ["Will my email address be visible in the page source?", "No. The address your answers go to is stored on our side and never appears in your HTML."],
    ],
  },
];
