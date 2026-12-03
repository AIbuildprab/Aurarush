export const site = {
  name: "AuraRush",
  email: "admin@aurarush.org",
  location: "Leicester, East Midlands",
  /** Where we work. Shown in the footer, contact page and about page. */
  reach: "Working across the UK, with clients in Canada.",
  address: { locality: "Leicester", region: "East Midlands", country: "GB" },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://aurarush.org",
  tagline: "Websites and marketing agency",
  description: "AuraRush builds websites and runs the marketing that gets local businesses found, chosen and paid. Plain English, no jargon.",
  legal: {
    entity: "",
    companyNumber: "",
    address: "",
    vatNumber: "",
    icoNumber: "",
  },
  social: [] as { label: string; href: string }[],
} as const;

/** Link to a booking calendar (Cal.com, Calendly). Set NEXT_PUBLIC_BOOKING_URL; while empty, "Book a call" goes to the enquiry form. */
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? "";

/** Where "Customer login" goes: the customer portal's address. Set NEXT_PUBLIC_LOGIN_URL; while empty, "Customer login" stays locked and cannot be clicked. */
export const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL ?? "";

export const navigation = {
  primary: [
    { href: "/services", label: "Services" },
    { href: "/work", label: "Work" },
    { href: "/insights", label: "Insights" },
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/how-we-work", label: "How we work" },
    { href: "/trust", label: "Our promises" },
    { href: "/contact", label: "Contact" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/cookies", label: "Cookie Policy" },
    { href: "/terms", label: "Terms" },
  ],
} as const;

export const interests = [
  "Outbound outreach",
  "Content and SEO",
  "Paid media",
  "Website or funnel",
  "Client system or dashboard",
  "Growth audit",
  "Managed support",
  "Not sure yet",
] as const;

export const timelines = ["As soon as possible", "Within three months", "Later this year", "Just exploring"] as const;

export const commitments = [
  { title: "A named person owns the work", text: "You always know who is responsible." },
  { title: "You approve what speaks for you", text: "Nothing goes out in your name unapproved." },
  { title: "Your accounts stay yours", text: "Sites, lists and content stay in your name." },
  { title: "Scope and cost in writing", text: "Agreed before any work starts." },
] as const;

export const howWeWork = [
  { title: "Talk", text: "A call about your business and what you want." },
  { title: "Plan", text: "A written plan with the price, before we start." },
  { title: "Build", text: "We build it and show you each step." },
  { title: "Grow", text: "We look after it and improve it every month." },
] as const;

export const engagements = [
  { name: "Marketing review", text: "A check of what works, and a written plan." },
  { name: "Focused build", text: "One system, with a clear scope and finish." },
  { name: "Build and managed support", text: "A build, then hosting and improvements." },
] as const;

export const howWeWorkFaqs = [
  { question: "Do I have to take ongoing support?", answer: "No. A focused build is complete in itself." },
  { question: "When do I see a price?", answer: "After a short conversation about scope, and before any work starts. We do not publish day rates." },
  { question: "Who will I deal with?", answer: "The people doing the work. We are based in Leicester and work with businesses across the UK and in Canada: admin@aurarush.org." },
] as const;

export const team: readonly { name: string; role: string; bio: string }[] = [];

/** Shown on the legal pages. Update when the wording changes. */
export const legalUpdated = "2 December 2026";

/** The company details sentence. It appears only for the details that have been filled in under `site.legal`. */
function companyDetails() {
  const { entity, companyNumber, address, icoNumber } = site.legal;
  const parts = [
    entity ? `AuraRush is a trading name of ${entity}` : "",
    companyNumber ? `company number ${companyNumber}` : "",
    address ? `registered office ${address}` : "",
    icoNumber ? `ICO registration ${icoNumber}` : "",
  ].filter(Boolean);
  return parts.length ? ` ${parts.join(", ")}.` : "";
}

export const legalPages = {
  privacy: {
    title: "Privacy Policy",
    path: "/privacy",
    sections: [
      {
        heading: "Who we are",
        body: `AuraRush is a websites and marketing agency based in Leicester, in the East Midlands. We work with businesses across the UK and in Canada. For any privacy question, email ${site.email}.${companyDetails()}`,
      },
      {
        heading: "What the enquiry form collects",
        body: "If you write to us, we collect your name, email, company, the kind of help you are interested in, your message, and any role, website or timeline you choose to add. We also store a record of your cookie choice on your device.",
      },
      {
        heading: "Why we use it",
        body: "We use enquiry details to reply to you, because you asked us to. We do not sell personal information and we do not use it for unrelated marketing. Your message is passed only to the email and form services that deliver it to us.",
      },
      {
        heading: "How long we keep it",
        body: "We keep enquiry records only for as long as we need them to reply and to keep a proper business record. When we no longer need them, we delete them.",
      },
      {
        heading: "Your rights",
        body: "Under UK GDPR you can ask for a copy of your information, ask us to correct it, or ask us to delete it where the law allows. You can also complain to the Information Commissioner’s Office.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    path: "/cookies",
    sections: [
      {
        heading: "What we store",
        body: "AuraRush stores your cookie choice in local storage on your device. That choice is essential to remember whether you allowed third-party embeds. We do not set analytics cookies.",
      },
      {
        heading: "Third-party content",
        body: "A booking calendar, map or video hosted by another company loads only after you choose Accept all or allow embeds.",
      },
      {
        heading: "How to change your mind",
        body: "Clear the saved site data for this website in your browser, then reload. The choice banner will appear again so you can choose again.",
      },
    ],
  },
  terms: {
    title: "Terms",
    path: "/terms",
    sections: [
      {
        heading: "Using this website",
        body: "This website describes AuraRush’s services. A project starts only when scope and cost are agreed in writing. Nothing on these pages is a quote.",
      },
      {
        heading: "Intellectual property",
        body: "The AuraRush name and logo belong to AuraRush. You may not copy the mark. Project files are licensed on the terms of the agreement for that work.",
      },
      {
        heading: "Liability",
        body: "Nothing in these terms limits any liability that cannot legally be limited. Each project is covered by the written agreement we make for that work. These terms are governed by the law of England and Wales.",
      },
    ],
  },
} as const;
