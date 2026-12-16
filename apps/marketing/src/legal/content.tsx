import type { ReactNode } from "react";
import { CONTACT_URL } from "../components/app-url";

export const UPDATED = "14 December 2026";
export const COMPANY = "Fillinn";
export const ADDRESS = "Made with love from India";

export interface Doc { title: string; description: string; intro: ReactNode; sections: { id: string; heading: string; body: ReactNode }[] }

const A = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} className="font-semibold underline decoration-2 underline-offset-4">{children}</a>;
const contact = <A href={CONTACT_URL}>contact form</A>;
const who = (
  <ul>
    <li><strong>Legal name:</strong> {COMPANY}</li>
    <li><strong>Address:</strong> {ADDRESS}</li>
    <li><strong>Contact:</strong> our {contact}</li>
  </ul>
);

export const PRIVACY: Doc = {
  title: "Privacy Policy",
  description: "What Fillinn collects, why, who it is shared with and how to reach us about your data.",
  intro: (
    <>
      <p>Fillinn is a form backend run by {COMPANY}, based in India (“we”, “us”). Our customers build forms, put them on their own sites, and we save each answer, score it with AI and email it to them. That means we handle two kinds of data, and our role is different for each.</p>
      <ul>
        <li><strong>Your account.</strong> If you sign up to Fillinn, we decide how your account data is used. We are the controller of it.</li>
        <li><strong>Answers people submit through a form.</strong> The customer who built the form decides why and how those answers are used. We process them on the customer’s behalf. If you filled in someone’s form and have a question about your answers, ask that business first.</li>
      </ul>
    </>
  ),
  sections: [
    { id: "collect", heading: "What we collect", body: (
      <>
        <h3>When you have a Fillinn account</h3>
        <ul>
          <li>Your email address, and your name if you give it or sign in with Google.</li>
          <li>A password, stored only as a salted hash. If you use Google sign-in we get your Google name, email address and profile picture and never your Google password.</li>
          <li>The forms you build, their settings, your scoring criteria, the address notifications go to, and your plan.</li>
          <li>Records of account actions, such as creating or deleting a form, and monthly usage counts.</li>
          <li>Each sign-in session: the time, your browser and system, and your IP address. We use this to keep your account secure, and show it on your Account page so you can recognise your devices and sign out any you don’t.</li>
        </ul>
        <h3>When someone submits a form</h3>
        <ul>
          <li>The answers they typed, exactly as sent.</li>
          <li>The AI label (warm, cold or spam), score and one-line reason we attach.</li>
          <li>A one-way hash of their IP address, used to spot repeat or abusive submissions. We don’t store the IP address itself with the submission. It is also used briefly as a counter key to limit how fast one address can submit, and those counters are cleared automatically on a rolling basis.</li>
        </ul>
        <h3>When you visit our website</h3>
        <ul>
          <li>Essential storage only, until you choose otherwise: your cookie choice, and a sign-in session if you are signed in.</li>
          <li>If you press Accept on the cookie banner, privacy-friendly analytics (Umami) and browser error reporting (Sentry). If you press Reject, neither runs. You can change your mind at any time with “Cookie settings” in the footer.</li>
          <li>If you join an early-access list, your email address and the plan you were interested in.</li>
        </ul>
      </>
    ) },
    { id: "why", heading: "Why we use it", body: (
      <>
        <ul>
          <li>To run the service: save submissions, score them, email the form owner, and show them in the dashboard. (Contract.)</li>
          <li>To keep it safe: rate limits, bot checks and spam detection, and investigating abuse. (Legitimate interests.)</li>
          <li>To fix problems and understand which parts of the site get used. Analytics and browser error reporting run only with your consent.</li>
          <li>To reply when you contact us, and to send service emails such as address confirmation and password reset.</li>
        </ul>
        <p>We don’t sell personal data, and we don’t use submissions or account data for advertising.</p>
      </>
    ) },
    { id: "ai", heading: "AI scoring", body: (
      <>
        <p>To label a submission we send its answers, the form’s name and the owner’s scoring criteria to an AI provider, which returns a label, a score and a short reason. We use Groq for this. The label is an automated suggestion for the form owner. Nobody is refused a service or has a legal decision made about them by it, and the form owner sees every submission whatever its label.</p>
        <p>Form owners can pause AI scoring on any form. While it is paused, nothing from that form is sent to the AI provider.</p>
      </>
    ) },
    { id: "share", heading: "Who we share it with", body: (
      <>
        <p>We use these companies to run Fillinn. They only get the data they need for their part.</p>
        <ul>
          <li><strong>Amazon Web Services</strong>, hosting of the website, dashboard and form API, in Sydney, Australia.</li>
          <li><strong>Neon</strong>, the database where accounts and submissions are stored, in Sydney, Australia.</li>
          <li><strong>Resend</strong>, which sends our emails, including lead notifications.</li>
          <li><strong>Groq</strong>, the AI provider used for scoring (see above).</li>
          <li><strong>Cloudflare</strong>, whose Turnstile bot check can appear on forms that turn it on.</li>
          <li><strong>Google</strong>, if you choose to sign in with Google.</li>
          <li><strong>Zoho</strong>, which hosts our support mailbox, when you write to us.</li>
          <li><strong>Umami</strong> and <strong>Sentry</strong>, analytics and error reporting, only after you accept the cookie banner. Our servers also send error reports to Sentry to help us fix faults.</li>
        </ul>
        <p>We may disclose data if the law requires it, or to protect people from fraud or abuse. If Fillinn is ever sold or merged, your data would move with it, and we would tell you first.</p>
      </>
    ) },
    { id: "transfers", heading: "Where it is stored", body: (
      <p>Accounts and submissions are stored in Australia. Some of the companies above, such as Groq, Resend and Cloudflare, process data in other countries, including the United States. Where the law requires a safeguard for that, we rely on the standard contractual terms those companies offer.</p>
    ) },
    { id: "keep", heading: "How long we keep it", body: (
      <>
        <p>Submissions stay until you delete them, delete the form, or delete your account. Where a plan has a history limit, submissions older than that limit are removed. Account details stay for as long as your account exists. Deleted data can remain in our encrypted backups for a short time, until they expire on a rolling basis.</p>
        <p>Short-lived items such as rate-limit counters are cleared automatically on a rolling basis. Early-access signups are kept until we have contacted you or you ask us to remove them.</p>
      </>
    ) },
    { id: "rights", heading: "Your choices and rights", body: (
      <>
        <ul>
          <li><strong>Form owners</strong> can delete any submission or form in the dashboard, download submissions as a CSV, and download everything we hold about their account as one file under <strong>Account</strong>, then <strong>Your data</strong>.</li>
          <li><strong>To delete your account</strong>, sign in and open <strong>Account</strong> in the dashboard. Deleting it permanently removes your forms, submissions, API tokens and sign-in straight away. It can’t be undone.</li>
          <li><strong>To ask for a copy of your data, or a correction</strong>, use our {contact}. We act on it within 30 days.</li>
          <li><strong>If you filled in someone’s form</strong> and want your answers corrected or deleted, ask the business that runs the form. If you tell us, we will pass it on to them and help them act on it.</li>
          <li>Depending on where you live, you may also have the right to object to or restrict some uses, and to complain to your local data protection authority.</li>
        </ul>
      </>
    ) },
    { id: "india", heading: "Indian law", body: (
      <>
        <p>We are based in India and handle personal data in line with the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000 and the rules made under it.</p>
        <p>If you are in India, you have the right to know what personal data of yours we process, to have it corrected or completed, to have it erased, to name someone to act for you if you can’t, and to have a complaint dealt with. Use our {contact} for any of these. We acknowledge a complaint and reply within 30 days. If you are not satisfied with our answer, you can complain to the Data Protection Board of India.</p>
      </>
    ) },
    { id: "security", heading: "Security", body: (
      <p>Connections use HTTPS. Each customer’s data is kept apart at the database level, passwords are hashed, and submitter IP addresses are stored only as hashes. No service can promise perfect security, so please choose a strong password. If we ever find a breach that affects you, we will tell you promptly.</p>
    ) },
    { id: "kids", heading: "Children", body: <p>Fillinn is built for businesses and isn’t aimed at children under 16. If you think a child has given us their data, tell us and we will remove it.</p> },
    { id: "changes", heading: "Changes and contact", body: (
      <>
        <p>If we change this policy in a way that matters, we will update the date above and, for account holders, email you. Questions about this policy or your data: use our {contact}.</p>
        {who}
      </>
    ) },
  ],
};

export const TERMS: Doc = {
  title: "Terms of Service",
  description: "The rules for using Fillinn: your account, your forms, acceptable use and our responsibilities.",
  intro: <p>These terms are the agreement between you and {COMPANY}, the business in India that runs Fillinn (“we”, “us”), when you use our website, dashboard, form API and tools. By creating an account or using Fillinn, you agree to them. If you use Fillinn for a business, you confirm you can agree on its behalf.</p>,
  sections: [
    { id: "service", heading: "What Fillinn does", body: <p>Fillinn lets you build forms, collect the answers people send, have AI label each lead as warm, cold or spam, and get an email for each one. We may improve, change or remove features over time. We’re early, so some things listed as “soon” may change or not ship.</p> },
    { id: "account", heading: "Your account", body: (
      <ul>
        <li>You must be at least 16 and give us a working email address.</li>
        <li>Keep your password safe. You are responsible for what happens under your account, so tell us quickly if you think someone else has got in.</li>
        <li>One person or business per account. Don’t share a login across unrelated businesses.</li>
      </ul>
    ) },
    { id: "content", heading: "Your forms and your visitors’ data", body: (
      <>
        <p>You own your forms and the answers collected through them. You give us permission to store, process, score and email that data as needed to run the service for you.</p>
        <p>You are responsible for the people who use your forms. In particular you must:</p>
        <ul>
          <li>have a lawful reason to collect what you ask, and tell your visitors what you do with it, for example with your own privacy notice;</li>
          <li>not use Fillinn to collect payment card numbers, passwords, government ID numbers, health records or other highly sensitive data;</li>
          <li>answer your visitors’ requests about their data. We process it for you and will help where we can.</li>
        </ul>
      </>
    ) },
    { id: "use", heading: "Acceptable use", body: (
      <>
        <p>Don’t use Fillinn to:</p>
        <ul>
          <li>break the law or infringe anyone’s rights;</li>
          <li>send spam, run scams or phishing, or collect data under false pretences;</li>
          <li>spread malware, or attack, overload or probe our systems or anyone else’s;</li>
          <li>collect data about children under 16;</li>
          <li>get around plan limits, rate limits or the bot protection on forms, or resell Fillinn without our written agreement.</li>
        </ul>
        <p>We may remove content or limit or suspend an account that breaks these rules, and where it is serious we may do so without notice.</p>
      </>
    ) },
    { id: "ai", heading: "AI labels", body: <p>Labels, scores and reasons are produced automatically and can be wrong. They are there to help you decide whom to answer first. They are not advice and not a decision about any person. Check the lead yourself before you act on it, especially where something important depends on it. You can pause AI scoring on any form whenever you like.</p> },
    { id: "plans", heading: "Plans and fair use", body: (
      <>
        <p>The Free plan costs nothing, and each plan has its own monthly AI scoring allowance, shown on our pricing page. Saving a submission and emailing it to you does not stop when you reach the allowance. Only AI scoring does.</p>
        <p>Use Fillinn in a reasonable way. If your use is unusually heavy or puts the service at risk for others, we may ask you to change it, limit it or move to a suitable plan.</p>
        <p>Paid plans are not on sale yet. When they are, we will show the price and billing terms before you pay, and tell you before any price change takes effect.</p>
      </>
    ) },
    { id: "available", heading: "Availability and changes", body: <p>We work to keep Fillinn running but don’t promise it will always be available or error-free. We may pause the service for maintenance or fixes. Keep your own copy of anything you can’t afford to lose, for example by downloading submissions.</p> },
    { id: "end", heading: "Ending your account", body: <p>You can stop using Fillinn at any time. To delete your account, sign in and open Account in the dashboard. That permanently removes your forms, submissions and sign-in straight away. We may suspend or end your account if you break these terms, if we have to by law, or if we stop offering the service, and where we reasonably can we will give you notice and a chance to download your data first.</p> },
    { id: "warranty", heading: "No warranties", body: <p>Fillinn is provided “as is” and “as available”. To the fullest extent the law allows, we do not give any warranty, express or implied, including that it will fit your purpose or be free of faults.</p> },
    { id: "liability", heading: "Limit of liability", body: <p>To the fullest extent the law allows, Fillinn is not liable for lost profits, lost leads, lost business or any indirect or consequential loss. Our total liability for any claim connected with the service is limited to the amount you paid us in the 12 months before the claim, or if you have paid nothing, to a nominal amount. Nothing in these terms limits liability that can’t be limited by law.</p> },
    { id: "privacy", heading: "Privacy", body: <p>How we handle personal data is explained in our <A href="/privacy">Privacy Policy</A>, which forms part of these terms.</p> },
    { id: "law", heading: "Governing law and disputes", body: (
      <>
        <p>These terms are governed by the laws of India. If we have a disagreement, please tell us first through our {contact}, and we will both try in good faith to settle it within 30 days. If that doesn’t work, the courts of India have jurisdiction.</p>
        <p>If any part of these terms can’t be enforced, the rest still applies.</p>
      </>
    ) },
    { id: "changes", heading: "Changes and contact", body: (
      <>
        <p>We may update these terms. If a change matters, we will update the date above and email account holders before it takes effect. If you keep using Fillinn afterwards, you accept the new terms. Questions: use our {contact}.</p>
        {who}
      </>
    ) },
  ],
};
