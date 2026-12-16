import { faqItems } from "./components/Faq";

export const SITE = "https://www.fillinn.in";

/** Structured data for the home page. The FAQ comes from the same list the page shows, so the two cannot drift apart. */
export const homeJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "Fillinn", alternateName: ["Fillin", "fillinn.in", "fillinn.ai"], url: `${SITE}/`, logo: `${SITE}/icon-512.png`, email: "owais@fillinn.in", areaServed: "IN", sameAs: ["https://www.instagram.com/fillinn.ai/", "https://www.npmjs.com/package/fillin-mcp"] },
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Fillinn", publisher: { "@id": `${SITE}/#org` }, inLanguage: "en" },
    {
      "@type": "SoftwareApplication", "@id": `${SITE}/#app`, name: "Fillinn", url: `${SITE}/`, applicationCategory: "BusinessApplication", operatingSystem: "Web",
      description: "A form backend that saves every submission, scores it warm, cold or spam with AI, and emails it to you with the label in the subject.",
      featureList: ["Saves every form submission", "AI label for each lead: warm, cold or spam, with a score and a one-line reason", "Plain-English scoring criteria per form", "Spam goes to a review folder and is never emailed", "Email alert for every lead", "Hosted form builder with templates and QR codes", "REST API and MCP server (fillin-mcp)"],
      offers: { "@type": "Offer", name: "Free plan", price: "0", priceCurrency: "INR", url: "https://app.fillinn.in/signup" },
      publisher: { "@id": `${SITE}/#org` },
    },
    { "@type": "FAQPage", mainEntity: faqItems.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
});
