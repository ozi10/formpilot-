/** Hand-written copy for each form template page. The fields, options and conditional logic on every page come from the real template in @formpilot/shared, so only the words around them live here. */
export interface Scored { criteria: string; warm: [string, string]; cold: [string, string] }
export interface TemplateCopy {
  slug: string;
  /** Shown in the H1 and title, for example "Contact form". Falls back to the template name. */
  title?: string;
  intro: string;
  who: string;
  /** Present when AI scoring is a good fit for this form. */
  scored?: Scored;
  /** Present when it is not. Says plainly what Fillinn still does. */
  notScored?: string;
}

export const COPY: Record<string, TemplateCopy> = {
  contact: {
    slug: "contact-form",
    intro: "The form every site needs: name, email and a message. It is the quickest way to give visitors a way to reach you without exposing your inbox to scrapers.",
    who: "Small businesses, freelancers and portfolio sites that want enquiries in one inbox, sorted so the real ones come first.",
    scored: {
      criteria: "A real enquiry about our services, with a clear request or a budget.",
      warm: ["Mary Major", "We need a new website for our clinic and want a quote this week."],
      cold: ["Sam Sample", "Just browsing, do you have a brochure?"],
    },
  },
  feedback: {
    slug: "customer-feedback-form",
    title: "Customer feedback form",
    intro: "Satisfaction faces, a 0 to 10 recommend score, a star rating and a comment. The comment box that appears depends on how happy the person is, so unhappy customers are asked what went wrong and happy ones are asked what went well.",
    who: "Shops, clinics, restaurants and service businesses that want to hear from customers and spot the unhappy ones quickly.",
    scored: {
      criteria: "Warm means an unhappy customer who describes a specific problem and needs a reply today.",
      warm: ["Jane Roe", "My order arrived broken and nobody answered my message."],
      cold: ["John Doe", "All fine, thanks."],
    },
  },
  quote: {
    slug: "insurance-quote-form",
    intro: "Collects the policy type, a vehicle number only when the person picks motor cover, a yearly budget and optional add-ons. The agent gets one complete request instead of three follow-up calls.",
    who: "Insurance agents and brokers who want ready-to-quote requests and fewer time-wasters.",
    scored: {
      criteria: "Warm means a person who wants a quote now, has a budget over $1,000 a year, and gave a phone number.",
      warm: ["Joe Schmo", "Motor policy for my new car, renewal is due next week."],
      cold: ["Mary Smith", "Just checking prices for later this year."],
    },
  },
  demo: {
    slug: "demo-request-form",
    title: "Demo request form",
    intro: "Company, team size, what they want to solve and when they would like to talk. Each answer helps you decide who to call first.",
    who: "Small software and service teams that run demos or consultations and want to prioritise the buyers.",
    scored: {
      criteria: "Warm means a company with 11 or more people that wants to talk this week and describes a clear problem.",
      warm: ["Joe Public", "Team of 40, our current tool is failing, can we talk Thursday?"],
      cold: ["Joe Bloggs", "Exploring options for next year."],
    },
  },
  quote_service: {
    slug: "service-quote-request-form",
    intro: "Service needed, budget, a deadline and a description of the job. It is built for businesses that give quotes for repairs, installation and projects.",
    who: "Contractors, repair and installation companies, event suppliers and consultants.",
    scored: {
      criteria: "Warm means a specific job with a budget over $1,000 and a deadline within a month.",
      warm: ["Jane Doe", "Need an AC installed in three rooms before the end of the month."],
      cold: ["Alex Doe", "How much do you charge?"],
    },
  },
  realestate: {
    slug: "real-estate-enquiry-form",
    title: "Real estate enquiry form",
    intro: "Buy or rent, budget, preferred area and an optional site visit date. The visit date only appears when the person says they want a visit, so the form stays short for everyone else.",
    who: "Developers, brokers and builders who get property enquiries from ads, hoardings and their website.",
    scored: {
      criteria: "Warm means a buyer with a stated budget, a preferred area, and a wish to visit this month.",
      warm: ["John Doe", "Looking to buy a 3 BHK, budget 1.2 Cr, can visit on Saturday."],
      cold: ["Jane Roe", "Just want to know the price range."],
    },
  },
  course: {
    slug: "course-enquiry-form",
    title: "Course enquiry form",
    intro: "Course of interest, current role or education, the best time for a call back and a question box. It gives admissions teams enough context to make the first call useful.",
    who: "Coaching classes, training institutes, bootcamps and course creators.",
    scored: {
      criteria: "Warm means someone ready to start this month and paying for it themselves.",
      warm: ["Jane Roe", "I want to join the next batch and can pay the fee this week."],
      cold: ["Sam Roe", "Is this course free?"],
    },
  },
  job: {
    slug: "job-application-form",
    intro: "Role, years of experience, a portfolio link, notice period and a short note. Candidates answer the same questions, so applications are easy to compare.",
    who: "Small teams and agencies that hire a few people a year and do not want a full applicant tracking system.",
    notScored: "Fillinn saves every application, emails it to you and sends obvious spam to a review folder. We would keep hiring decisions with a person, so we would not use AI scoring to rank candidates.",
  },
  event: {
    slug: "event-registration-form",
    intro: "Name, contact details, how they will attend, number of guests and dietary needs. The dietary question only appears for people who attend in person.",
    who: "Organisers of workshops, meetups, launches and small conferences.",
    notScored: "Registrations are not leads, so there is nothing to score. Fillinn saves each registration, emails you a copy and sends likely bot sign-ups to a review folder.",
  },
  reservation: {
    slug: "table-reservation-form",
    intro: "Date, time, number of guests, occasion and special requests. A short form that gives a restaurant or cafe everything needed to confirm a booking.",
    who: "Restaurants, cafes and small venues that take bookings by phone and want them in one place.",
    notScored: "Bookings do not need scoring. Fillinn saves each request, emails it to you and sends likely fake bookings to a review folder.",
  },
  support: {
    slug: "support-request-form",
    intro: "Topic, urgency and a description of what went wrong. It helps a small team see the urgent issues first.",
    who: "Small product and service teams that handle support from one inbox.",
    scored: {
      criteria: "Warm means a customer who cannot use the product at all and describes what is broken.",
      warm: ["Joe Public", "Checkout fails for every customer since this morning."],
      cold: ["Joe Bloggs", "Is there a dark mode?"],
    },
  },
  nps: {
    slug: "nps-survey",
    title: "NPS survey",
    intro: "One 0 to 10 question, then a follow-up that depends on the score. Detractors are asked what went wrong and promoters are asked what they liked.",
    who: "Product and service teams that want a quick pulse on how customers feel.",
    notScored: "A survey answer is a signal, not a lead. Fillinn saves each response, emails it to you and sends likely spam to a review folder so your numbers stay cleaner.",
  },
  waitlist: {
    slug: "waitlist-form",
    intro: "Email, what they plan to use it for and how they heard about you. The answers tell you who to invite first.",
    who: "Founders collecting early access sign-ups before a launch.",
    scored: {
      criteria: "Warm means a person with a clear use case who would use it for work in the next month.",
      warm: ["Jane Public", "I run a design studio and want a lead form for client sites."],
      cold: ["Sam Sample", "Just curious."],
    },
  },
  order: {
    slug: "order-form",
    intro: "Product, quantity, shipping address and notes. It lets a small seller take orders from an Instagram bio or a WhatsApp link without building a shop.",
    who: "Home bakers, creators and small sellers who take orders by message.",
    notScored: "Orders do not need scoring. Fillinn saves each one, emails it to you, and sends likely fake orders to a review folder.",
  },
  newsletter: {
    slug: "newsletter-signup-form",
    intro: "Email, first name and the topics they want to hear about. Collect subscribers with a hosted link or by pasting the form on your site.",
    who: "Writers, creators and small publications building an email list.",
    notScored: "A subscriber is not a lead, so we would not score. Fillinn saves each sign-up and sends likely bot sign-ups to a review folder.",
  },
  feature: {
    slug: "feature-request-form",
    intro: "What they need, why, and how important it is to them. It turns scattered requests into something you can rank.",
    who: "Product teams and founders who collect feature ideas from customers.",
    scored: {
      criteria: "Warm means a paying customer who says a missing feature blocks their work.",
      warm: ["Joe Public", "Without CSV export we cannot use this for client reports."],
      cold: ["Joe Bloggs", "Would be nice to have a mobile app someday."],
    },
  },
  research: {
    slug: "user-research-interview-form",
    title: "User research interview form",
    intro: "Role, how they use the product and when they are free to talk. It helps you pick the right people to interview.",
    who: "Founders and researchers recruiting customers for interviews.",
    scored: {
      criteria: "Warm means an active user in our target role who is free to talk this week.",
      warm: ["Jane Public", "Agency owner, use it on all client sites, free Tuesday or Wednesday."],
      cold: ["Sam Sample", "Signed up once, haven't used it."],
    },
  },
  engagement: {
    slug: "employee-engagement-survey",
    intro: "Anonymous scores for motivation, support and recommending the company. It gives a small team an honest picture.",
    who: "Small companies that want regular, anonymous feedback from the team.",
    notScored: "We would not score employee answers. Fillinn saves every response and you read them yourself.",
  },
  exit: {
    slug: "exit-survey",
    intro: "Why they are leaving and what would have changed their mind. Short enough that people actually fill it in.",
    who: "Small teams that want to learn why people leave.",
    notScored: "We would not score a leaving employee. Fillinn saves each response and emails it to you, so a person reads every one.",
  },
  team_event: {
    slug: "team-event-signup-form",
    intro: "Attendance, meal choice and accessibility needs. It replaces the chat thread where people reply with a thumbs up.",
    who: "Office managers and team leads planning offsites and lunches.",
    notScored: "Team sign-ups do not need scoring. Fillinn saves each reply and emails you a copy.",
  },
  suggestions: {
    slug: "suggestion-box-form",
    intro: "An idea, the area it affects and a choice to stay anonymous. A simple digital suggestion box.",
    who: "Teams, clubs and schools that want ideas from everyone, including quiet people.",
    notScored: "We would not score suggestions. Fillinn saves each idea and sends likely spam to a review folder.",
  },
  quiz: {
    slug: "online-quiz",
    intro: "Multiple choice questions and an email to send the results to. A light way to engage an audience.",
    who: "Creators, teachers and brands that run quizzes to grow an email list.",
    notScored: "A quiz entry is not a lead. Fillinn saves each entry and sends likely bot entries to a review folder.",
  },
  rsvp: {
    slug: "rsvp-form",
    intro: "Yes or no, number of guests, meal choice and a note for the host. One link replaces a long group chat.",
    who: "Anyone hosting a wedding, party or small gathering.",
    notScored: "A reply from a guest does not need scoring. Fillinn saves each RSVP, emails it to you and filters out bots.",
  },
  volunteer: {
    slug: "volunteer-signup-form",
    intro: "Availability, skills, where they would like to help and an emergency contact. Everything a coordinator needs in one place.",
    who: "Charities, schools, clubs and community events.",
    notScored: "Volunteers are not leads. Fillinn saves each sign-up and emails it to you.",
  },
};

export const slugFor = (id: string) => COPY[id]?.slug ?? id;

/** Every template must have copy. Throwing here fails the build instead of shipping a blank page. */
export function copyOf(id: string): TemplateCopy {
  const c = COPY[id];
  if (!c) throw new Error(`No page copy for template "${id}". Add it to templateCopy.ts.`);
  return c;
}
