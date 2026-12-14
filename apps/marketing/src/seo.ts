import { faqItems } from "./components/Faq";

export const SITE = "https://www.fillinn.in";

/** Structured data for the home page. The FAQ comes from the same list the page shows, so the two cannot drift apart. */
export const homeJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "Fillin", alternateName: ["Fillinn", "fillinn.in"], url: `${SITE}/`, logo: `${SITE}/icon-512.png`, email: "owais@fillinn.in", areaServed: "IN" },
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Fillin", publisher: { "@id": `${SITE}/#org` }, inLanguage: "en" },
    {
      "@type": "SoftwareApplication", "@id": `${SITE}/#app`, name: "Fillin", url: `${SITE}/`, applicationCategory: "BusinessApplication", operatingSystem: "Web",
      description: "A form backend that saves every submission, scores it warm, cold or spam with AI, and emails it to you with the label in the subject.",
      offers: { "@type": "Offer", name: "Free plan", price: "0", priceCurrency: "INR", url: "https://app.fillinn.in/signup" },
      publisher: { "@id": `${SITE}/#org` },
    },
    { "@type": "FAQPage", mainEntity: faqItems.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
});
