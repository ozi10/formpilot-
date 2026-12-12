import { DEFAULT_FIELDS, type FormField } from "./fields";

/** Starting points offered when a form is created. Everything can be changed afterwards in the Build tab. */
export interface FormTemplate { id: string; name: string; group: string; blurb: string; fields: FormField[] }

export const FORM_TEMPLATES: FormTemplate[] = [
  { id: "contact", name: "Contact form", group: "General", blurb: "Name, email and a message.", fields: DEFAULT_FIELDS },
  {
    id: "feedback", name: "Customer feedback", group: "Feedback", blurb: "Satisfaction faces, a 0–10 recommend score, stars and a comment.",
    fields: [
      { name: "name", label: "Name", type: "text", required: false, placeholder: "Name (optional)" },
      { name: "email", label: "Email", type: "email", required: false, placeholder: "Email (optional)" },
      { name: "satisfaction", label: "How satisfied are you with our service?", type: "smiley", required: true },
      { name: "recommend", label: "How likely are you to recommend us to a friend?", type: "scale", required: false, scale: { min: 0, max: 10, low: "Not likely", high: "Very likely" } },
      { name: "rating", label: "How would you rate your experience?", type: "rating", required: false, scale: { max: 5 } },
      { name: "what_went_wrong", label: "What could we do better?", type: "textarea", required: false, showIf: { field: "satisfaction", op: "lte", value: "Neutral" } },
      { name: "what_went_well", label: "What did we do well?", type: "textarea", required: false, showIf: { field: "satisfaction", op: "gte", value: "Happy" } },
    ],
  },
  {
    id: "quote", name: "Insurance quote", group: "Sales", blurb: "Policy type, vehicle details only for motor, budget and add-ons.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "policy_type", label: "Policy type", type: "radio", required: true, options: ["Health", "Life", "Motor", "Home"] },
      { name: "vehicle_number", label: "Vehicle plate or VIN", type: "text", required: true, showIf: { field: "policy_type", op: "equals", value: "Motor" } },
      { name: "add_ons", label: "Add-ons", type: "checkboxes", required: false, options: ["Roadside assistance", "Rental car cover", "Gap coverage"], showIf: { field: "policy_type", op: "equals", value: "Motor" } },
      { name: "budget", label: "Yearly budget", type: "select", required: false, options: ["Under $1,000", "$1,000 – $2,500", "$2,500 – $5,000", "Over $5,000"] },
      { name: "message", label: "Anything else we should know?", type: "textarea", required: false },
      { name: "consent", label: "I agree to be contacted", type: "checkbox", required: true },
    ],
  },
  {
    id: "demo", name: "Demo or consultation request", group: "Sales", blurb: "Company, team size, what they need and when to talk.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Work email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "company", label: "Company", type: "text", required: true },
      { name: "team_size", label: "Team size", type: "select", required: false, options: ["1–10","11–50","51–200","200+"] },
      { name: "need", label: "What do you want to solve?", type: "textarea", required: true },
      { name: "when", label: "When would you like to talk?", type: "select", required: false, options: ["This week","Next week","Later this month","Just exploring"] },
    ],
  },
  {
    id: "quote_service", name: "Service quote request", group: "Sales", blurb: "Service type, budget, deadline and details of the job.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "service", label: "Service needed", type: "select", required: true, options: ["Installation","Repair","Maintenance","Consultation","Other"] },
      { name: "budget", label: "Budget", type: "select", required: false, options: ["Under $1,000","$1,000 – $5,000","$5,000 – $25,000","Over $25,000"] },
      { name: "deadline", label: "Needed by", type: "date", required: false },
      { name: "details", label: "Describe the job", type: "textarea", required: true },
    ],
  },
  {
    id: "realestate", name: "Property enquiry", group: "Sales", blurb: "Buy or rent, budget, location, and a visit date only if they want one.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "interest", label: "I want to", type: "radio", required: true, options: ["Buy","Rent"] },
      { name: "budget", label: "Budget", type: "select", required: false, options: ["Under $250,000","$250,000 – $500,000","$500,000 – $1M","Over $1M"] },
      { name: "location", label: "Preferred area", type: "text", required: false },
      { name: "visit", label: "Do you want a site visit?", type: "radio", required: false, options: ["Yes","Not yet"] },
      { name: "visit_date", label: "Preferred visit date", type: "date", required: false, showIf: { field: "visit", op: "equals", value: "Yes" } },
    ],
  },
  {
    id: "course", name: "Course or admission enquiry", group: "Education", blurb: "Course, background and the best time for a call back.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "course", label: "Course of interest", type: "select", required: true, options: ["Beginner","Intermediate","Advanced","Not sure yet"] },
      { name: "background", label: "Current role or education", type: "text", required: false },
      { name: "call_time", label: "Best time to call", type: "select", required: false, options: ["Morning","Afternoon","Evening"] },
      { name: "question", label: "Any questions?", type: "textarea", required: false },
    ],
  },
  {
    id: "job", name: "Job application", group: "Hiring", blurb: "Role, experience, portfolio link and a short note.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "role", label: "Role applying for", type: "text", required: true },
      { name: "experience", label: "Years of experience", type: "select", required: true, options: ["0–1","2–4","5–9","10+"] },
      { name: "portfolio", label: "Portfolio or LinkedIn", type: "url", required: false },
      { name: "notice", label: "Notice period", type: "select", required: false, options: ["Immediate","15 days","30 days","60+ days"] },
      { name: "note", label: "Why do you want this role?", type: "textarea", required: false },
    ],
  },
  {
    id: "event", name: "Event registration", group: "Events", blurb: "Attendees, ticket type, dietary needs only if attending in person.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "attendance", label: "How will you attend?", type: "radio", required: true, options: ["In person","Online"] },
      { name: "guests", label: "Number of guests", type: "number", required: false },
      { name: "diet", label: "Dietary needs", type: "select", required: false, options: ["None","Vegetarian","Vegan","Gluten-free","Allergy (tell us below)"], showIf: { field: "attendance", op: "equals", value: "In person" } },
      { name: "note", label: "Anything we should know?", type: "textarea", required: false },
      { name: "consent", label: "I agree to be contacted about this event", type: "checkbox", required: true },
    ],
  },
  {
    id: "reservation", name: "Table reservation", group: "Hospitality", blurb: "Date, time, guests, occasion and special requests.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "time", label: "Time", type: "select", required: true, options: ["12:00 PM","1:30 PM","7:00 PM","8:30 PM","9:30 PM"] },
      { name: "guests", label: "Guests", type: "select", required: true, options: ["1–2","3–4","5–6","7–10","More than 10"] },
      { name: "occasion", label: "Occasion", type: "select", required: false, options: ["None","Birthday","Anniversary","Business","Other"] },
      { name: "requests", label: "Special requests", type: "textarea", required: false },
    ],
  },
  {
    id: "support", name: "Support request", group: "Support", blurb: "Topic, urgency and what went wrong.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "topic", label: "What is this about?", type: "select", required: true, options: ["Billing","Technical problem","Account","Feature request","Other"] },
      { name: "urgency", label: "How urgent is it?", type: "radio", required: true, options: ["Low","Normal","Urgent"] },
      { name: "order", label: "Order or account ID", type: "text", required: false },
      { name: "issue", label: "What happened?", type: "textarea", required: true },
    ],
  },
  {
    id: "nps", name: "Quick NPS survey", group: "Feedback", blurb: "One 0–10 question, then a follow-up that depends on the score.",
    fields: [
      { name: "recommend", label: "How likely are you to recommend us to a friend or colleague?", type: "scale", required: true, scale: { min: 0, max: 10, low: "Not likely", high: "Very likely" } },
      { name: "why_low", label: "What is the main thing we should fix?", type: "textarea", required: false, showIf: { field: "recommend", op: "lte", value: "6" } },
      { name: "why_high", label: "What do you like most?", type: "textarea", required: false, showIf: { field: "recommend", op: "gte", value: "9" } },
      { name: "email", label: "Email (if you want a reply)", type: "email", required: false },
    ],
  },
  {
    id: "waitlist", name: "Waitlist or early access", group: "General", blurb: "Email, what they will use it for, and how they heard of you.",
    fields: [
      { name: "email", label: "Email", type: "email", required: true },
      { name: "name", label: "Name", type: "text", required: false },
      { name: "use", label: "What will you use it for?", type: "textarea", required: false },
      { name: "source", label: "How did you hear about us?", type: "select", required: false, options: ["Search","Friend or colleague","Social media","Other"] },
    ],
  },
  {
    id: "order", name: "Order form", group: "Creators", blurb: "Product, quantity, shipping address and notes for selling online.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "product", label: "Product", type: "select", required: true, options: ["Standard", "Premium", "Bundle"] },
      { name: "quantity", label: "Quantity", type: "number", required: true },
      { name: "address", label: "Shipping address", type: "textarea", required: true },
      { name: "country", label: "Country", type: "select", required: true, options: ["United States", "Canada", "United Kingdom", "Germany", "France", "Other"] },
      { name: "notes", label: "Order notes", type: "textarea", required: false },
    ],
  },
  {
    id: "newsletter", name: "Newsletter signup", group: "Creators", blurb: "Email, first name and the topics they want to hear about.",
    fields: [
      { name: "email", label: "Email", type: "email", required: true },
      { name: "first_name", label: "First name", type: "text", required: false },
      { name: "topics", label: "Topics you want", type: "checkboxes", required: false, options: ["Product news", "Tips and guides", "Case studies", "Offers"] },
      { name: "frequency", label: "How often?", type: "radio", required: false, options: ["Weekly", "Monthly"] },
    ],
  },
  {
    id: "feature", name: "Feature request", group: "Product", blurb: "What they need, why, and how important it is.",
    fields: [
      { name: "email", label: "Email", type: "email", required: true },
      { name: "title", label: "What would you like us to build?", type: "text", required: true },
      { name: "problem", label: "What problem does it solve for you?", type: "textarea", required: true },
      { name: "importance", label: "How important is this?", type: "radio", required: true, options: ["Nice to have", "Important", "Blocking my work"] },
      { name: "workaround", label: "What do you do today instead?", type: "textarea", required: false },
    ],
  },
  {
    id: "research", name: "User research interview", group: "Product", blurb: "Role, how they use the product and when they are free to talk.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "role", label: "Your role", type: "text", required: true },
      { name: "usage", label: "How often do you use the product?", type: "select", required: true, options: ["Daily", "Weekly", "Monthly", "Rarely"] },
      { name: "goal", label: "What do you mainly use it for?", type: "textarea", required: false },
      { name: "time", label: "Best time for a 30 minute call", type: "select", required: false, options: ["Weekday morning", "Weekday afternoon", "Evening"] },
      { name: "timezone", label: "Time zone", type: "text", required: false },
      { name: "consent", label: "I agree to this call being recorded", type: "checkbox", required: true },
    ],
  },
  {
    id: "engagement", name: "Employee engagement survey", group: "HR", blurb: "Anonymous scores for motivation, support and recommending the company.",
    fields: [
      { name: "motivated", label: "How motivated do you feel at work?", type: "smiley", required: true },
      { name: "support", label: "I get the support I need from my manager", type: "rating", required: true, scale: { max: 5 } },
      { name: "recommend", label: "How likely are you to recommend working here?", type: "scale", required: true, scale: { min: 0, max: 10, low: "Not likely", high: "Very likely" } },
      { name: "team", label: "Team", type: "select", required: false, options: ["Engineering", "Sales", "Support", "Operations", "Other"] },
      { name: "change", label: "What one thing would improve your work?", type: "textarea", required: false },
    ],
  },
  {
    id: "exit", name: "Exit survey", group: "HR", blurb: "Why they are leaving and what would have changed their mind.",
    fields: [
      { name: "reason", label: "Main reason for leaving", type: "select", required: true, options: ["Better opportunity", "Compensation", "Management", "Growth", "Workload", "Relocation", "Other"] },
      { name: "other_reason", label: "Tell us more", type: "textarea", required: false, showIf: { field: "reason", op: "equals", value: "Other" } },
      { name: "experience", label: "Overall experience here", type: "smiley", required: true },
      { name: "manager", label: "My manager supported me", type: "rating", required: false, scale: { max: 5 } },
      { name: "return", label: "Would you work here again?", type: "radio", required: false, options: ["Yes", "Maybe", "No"] },
      { name: "advice", label: "What would you change?", type: "textarea", required: false },
    ],
  },
  {
    id: "team_event", name: "Team event signup", group: "Office", blurb: "Attendance, meal choice and accessibility needs.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "attending", label: "Will you attend?", type: "radio", required: true, options: ["Yes", "No", "Maybe"] },
      { name: "guest", label: "Bringing a guest?", type: "radio", required: false, options: ["No", "Yes"], showIf: { field: "attending", op: "equals", value: "Yes" } },
      { name: "meal", label: "Meal preference", type: "select", required: false, options: ["No preference", "Vegetarian", "Vegan", "Gluten-free"], showIf: { field: "attending", op: "equals", value: "Yes" } },
      { name: "access", label: "Accessibility needs", type: "textarea", required: false },
    ],
  },
  {
    id: "suggestions", name: "Internal suggestion box", group: "Office", blurb: "An idea, which area it affects and whether to stay anonymous.",
    fields: [
      { name: "idea", label: "Your suggestion", type: "textarea", required: true },
      { name: "area", label: "Area", type: "select", required: false, options: ["Process", "Tools", "Culture", "Benefits", "Facilities", "Other"] },
      { name: "impact", label: "How much would it help?", type: "scale", required: false, scale: { min: 1, max: 5, low: "A little", high: "A lot" } },
      { name: "email", label: "Email (leave empty to stay anonymous)", type: "email", required: false },
    ],
  },
  {
    id: "quiz", name: "Online quiz", group: "Personal", blurb: "Multiple choice questions and an email to send the results.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "q1", label: "Which planet is closest to the sun?", type: "radio", required: true, options: ["Venus", "Mercury", "Mars", "Earth"] },
      { name: "q2", label: "How many continents are there?", type: "radio", required: true, options: ["5", "6", "7", "8"] },
      { name: "q3", label: "Which of these are primary colours?", type: "checkboxes", required: false, options: ["Red", "Green", "Blue", "Yellow"] },
      { name: "q4", label: "In one sentence, what is the water cycle?", type: "textarea", required: false },
    ],
  },
  {
    id: "rsvp", name: "RSVP", group: "Personal", blurb: "Yes or no, number of guests, meal choice and a message to the host.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "rsvp", label: "Will you come?", type: "radio", required: true, options: ["Joyfully accept", "Regretfully decline"] },
      { name: "guests", label: "Number of guests", type: "select", required: false, options: ["Just me", "2", "3", "4"], showIf: { field: "rsvp", op: "equals", value: "Joyfully accept" } },
      { name: "meal", label: "Meal choice", type: "select", required: false, options: ["Meat", "Fish", "Vegetarian", "Vegan"], showIf: { field: "rsvp", op: "equals", value: "Joyfully accept" } },
      { name: "note", label: "A note for the host", type: "textarea", required: false },
    ],
  },
  {
    id: "volunteer", name: "Volunteer signup", group: "Personal", blurb: "Availability, skills and an emergency contact.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "days", label: "Days you can help", type: "checkboxes", required: true, options: ["Weekdays", "Saturday", "Sunday", "Evenings"] },
      { name: "role", label: "Where would you like to help?", type: "select", required: false, options: ["Setup", "Registration", "Food", "Cleanup", "Anywhere"] },
      { name: "skills", label: "Skills or experience", type: "textarea", required: false },
      { name: "emergency", label: "Emergency contact name and phone", type: "text", required: true },
    ],
  },
];

export const templateFields = (id: string): FormField[] => FORM_TEMPLATES.find((t) => t.id === id)?.fields ?? DEFAULT_FIELDS;
