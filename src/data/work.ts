import type { ServiceSlug } from "@/data/services";
import tourSizes from "@/data/tour-sizes.json";

export type CaseStudy = {
  slug: string;
  client: string;
  sector: string;
  location: string;
  liveUrl: string;
  status: "live" | "in-progress";
  /** Only "confirmed" studies are published. */
  permission: "confirmed" | "pending";
  serviceSlugs: ServiceSlug[];
  headline: string;
  summary: string;
  problem: string;
  solution: string;
  result: string;
  deliverables: string[];
  /** Facts the client states publicly. Always labelled with source and date. */
  context?: { label: string; value: string }[];
  /** Home page card copy. Case-study pages keep `headline` and `summary`. */
  card: { label: string; headline: string; line: string; fact?: string };
  frames: { desktop: string; mobile: string; alt: string };
  /** A recorded scroll through the live site at phone size, played in the home page phone. The poster is its first frame. */
  phoneClip?: { src: string; poster: string };
  /** Screens of the client system, all with fictional demo data. */
  dashboards?: {
    trainer: { src: string; alt: string; caption: string }[];
    client: { src: string; alt: string; caption: string }[];
  };
  video?: { status: "placeholder" | "ready"; poster?: string; mp4?: string; captions?: string; transcript?: string };
};

const checkedOn = "26 November 2026";
export const contextNote = `Stated by the client on its own website, checked ${checkedOn}. Not audited by AuraRush.`;

export const caseStudies: CaseStudy[] = [
  {
    slug: "stpt-coaching",
    client: "STPT Coaching",
    sector: "Personal training",
    location: "Leicester, UK",
    liveUrl: "https://www.stptcoaching.com/",
    status: "live",
    permission: "confirmed",
    serviceSlugs: ["websites-and-funnels", "client-systems-and-dashboards"],
    headline: "A coaching site with a client dashboard",
    summary: "Personal trainer site with a fully customised client dashboard.",
    problem: "Visitors needed to apply, not browse, and clients needed somewhere to continue.",
    solution: "A site built around one application, with results and reviews placed for hesitant visitors, and a dashboard behind it.",
    result: "One enquiry path and a defined client area. Dashboard walkthrough in production.",
    deliverables: ["Website", "Application funnel", "Client dashboard"],
    context: [{ label: "Clients coached", value: "100+" }],
    card: { label: "Personal training · Leicester", headline: "Apply once, then train from a dashboard", line: "A coaching site built around one application, with a private area where clients carry on.", fact: "100+ clients coached, stated by the client" },
    frames: { desktop: "/work/stpt-coaching/desktop.webp", mobile: "/work/stpt-coaching/mobile.webp", alt: "STPT Coaching website home page" },
    phoneClip: { src: "/work/stpt-coaching/phone.mp4", poster: "/work/stpt-coaching/phone-poster.webp" },
    dashboards: {
      trainer: [
        { src: "/work/stpt-coaching/dashboards/trainer-clients.webp", alt: "Trainer dashboard showing the client list and a snapshot of check-ins and messages", caption: "Every client, what needs attention, recent check-ins and messages" },
        { src: "/work/stpt-coaching/dashboards/trainer-checkins.webp", alt: "Trainer dashboard showing a client's weight and sleep trends and check-in history", caption: "Weight and sleep trends from daily check-ins" },
        { src: "/work/stpt-coaching/dashboards/trainer-nutrition.webp", alt: "Trainer dashboard showing a client's daily macro targets and meal plan templates", caption: "Macro targets and meal plan templates for each client" },
      ],
      client: [
        { src: "/work/stpt-coaching/dashboards/client-home.webp", alt: "Client app home screen with the week's sessions, daily check-in and nutrition targets", caption: "Home: the week, today's check-in and macros" },
        { src: "/work/stpt-coaching/dashboards/client-training.webp", alt: "Client app training screen", caption: "Training: today's session and plan" },
        { src: "/work/stpt-coaching/dashboards/client-nutrition.webp", alt: "Client app nutrition screen", caption: "Nutrition: meals and targets" },
        { src: "/work/stpt-coaching/dashboards/client-progress.webp", alt: "Client app progress screen with a weight chart", caption: "Progress: weight and body composition" },
      ],
    },
    video: {
      status: "ready",
      mp4: "/work/stpt-coaching/dashboard-walkthrough.mp4",
      poster: "/work/stpt-coaching/dashboard-walkthrough-poster.webp",
      transcript:
        "A 28 second silent walkthrough with a cursor using fictional demo data.\nFor the trainer: every client in one place, with what needs attention, recent check-ins and messages; weight and sleep trends from daily check-ins; macro targets and meal plan templates for each client.\nFor the client, on their phone: the home screen with the week, daily check-in and macros; training; nutrition; and progress with weight and body composition.",
    },
  },
  {
    slug: "mindfull-food-fitness",
    client: "Mindfull Food Fitness",
    sector: "Personal training",
    location: "Leicester, UK, and online",
    liveUrl: "https://www.mindfullfoodfitness.com/",
    status: "in-progress",
    permission: "confirmed",
    serviceSlugs: ["websites-and-funnels", "client-systems-and-dashboards"],
    headline: "A 12-month programme, explained",
    summary: "Personal trainer site with a client dashboard, currently in progress.",
    problem: "A long programme has to be understood before anyone asks about price.",
    solution: "The coach's story, the four phases and what is included, leading to pricing and enquiry.",
    result: "Site live. Dashboard in progress; this study will update when it ships.",
    deliverables: ["Website", "Programme and pricing pages", "PT dashboard (in progress)"],
    card: { label: "Personal training · Leicester and online", headline: "A 12-month programme, made easy to understand", line: "The coach's story, four phases and pricing, explained before anyone has to ask.", fact: "Dashboard in progress" },
    frames: { desktop: "/work/mindfull-food-fitness/desktop.webp", mobile: "/work/mindfull-food-fitness/mobile.webp", alt: "Mindfull Food Fitness website home page" },
    phoneClip: { src: "/work/mindfull-food-fitness/phone.mp4", poster: "/work/mindfull-food-fitness/phone-poster.webp" },
  },
  {
    slug: "ninh-studio",
    client: "Ninh Studio",
    sector: "Photography studio",
    location: "East Vancouver, Canada",
    liveUrl: "https://www.ninhstudio.ca/",
    status: "live",
    permission: "confirmed",
    serviceSlugs: ["websites-and-funnels"],
    headline: "One studio, sold two ways",
    summary: "Photography studio based in Canada.",
    problem: "Sessions are quoted by enquiry, while the space is listed by the hour.",
    solution: "Sessions grouped by type, a studio section for renters, and clear paths to Book a Session and Pricing.",
    result: "Visitors can tell in seconds whether they want a session or the room.",
    deliverables: ["Website", "Sessions and pricing structure", "Studio hire section"],
    context: [{ label: "Google rating", value: "5.0 from 22 reviews" }],
    card: { label: "Photography · East Vancouver", headline: "One studio, sold two ways", line: "Sessions for clients and the room for hire, each with its own clear next step.", fact: "5.0 on Google, 22 reviews" },
    frames: { desktop: "/work/ninh-studio/desktop.webp", mobile: "/work/ninh-studio/mobile.webp", alt: "Ninh Studio website home page" },
    phoneClip: { src: "/work/ninh-studio/phone.mp4", poster: "/work/ninh-studio/phone-poster.webp" },
  },
  {
    slug: "green-lotus-landscape",
    client: "Green Lotus Landscape",
    sector: "Landscaping",
    location: "Vancouver, Canada",
    liveUrl: "https://www.greenlotuslandscapes.ca/",
    status: "live",
    permission: "confirmed",
    serviceSlugs: ["websites-and-funnels"],
    headline: "Finished work first, a quote one tap away",
    summary: "Landscaping business doing garden work and more.",
    problem: "Homeowners choose on trust and need to see the work quickly.",
    solution: "Before-and-after project stories, plain-English services, reviews and a quote path in the header.",
    result: "The page answers: what do you do, can I see it, what happens next.",
    deliverables: ["Website", "Project story layout", "Quote request path"],
    context: [{ label: "Google rating", value: "4.9 from 19 reviews" }],
    card: { label: "Landscaping · Vancouver", headline: "Finished work first, a quote one tap away", line: "Before-and-after projects and plain-English services, so homeowners can trust you quickly.", fact: "4.9 on Google, 19 reviews" },
    frames: { desktop: "/work/green-lotus-landscape/desktop.webp", mobile: "/work/green-lotus-landscape/mobile.webp", alt: "Green Lotus Landscape website home page" },
    phoneClip: { src: "/work/green-lotus-landscape/phone.mp4", poster: "/work/green-lotus-landscape/phone-poster.webp" },
  },
  {
    slug: "raindrops-beauty-salon",
    client: "Raindrops Beauty Salon",
    sector: "Home salon",
    location: "Abbotsford, Canada",
    liveUrl: "https://www.raindropsbeautysalonltd.com/",
    status: "live",
    permission: "confirmed",
    serviceSlugs: ["websites-and-funnels"],
    headline: "A full menu that leads to a message",
    summary: "Home salon based in Canada.",
    problem: "Customers must find the right service fast, often on a phone, and trust the work before they call.",
    solution: "A new look in cream, gold and deep brown. Bridal packages, a full price list, photo galleries of bridal and hair work, reviews, and booking by phone or WhatsApp.",
    result: "Customers see what suits their occasion, what it costs and how to ask, on one page.",
    deliverables: ["Website redesign", "Bridal packages and price list", "Photo galleries", "Phone and WhatsApp path"],
    card: { label: "Home salon · Abbotsford", headline: "A full menu that leads to a message", line: "Bridal packages, a full price list and galleries, with booking by phone or WhatsApp." },
    frames: { desktop: "/work/raindrops-beauty-salon/desktop.webp", mobile: "/work/raindrops-beauty-salon/mobile.webp", alt: "Raindrops Beauty Salon website home page" },
    phoneClip: { src: "/work/raindrops-beauty-salon/phone.mp4", poster: "/work/raindrops-beauty-salon/phone-poster.webp" },
  },
];

export function getPublishedWork() {
  return caseStudies.filter((study) => study.permission === "confirmed");
}

export function getWork(slug: string) {
  return getPublishedWork().find((study) => study.slug === slug);
}

type TourSizes = Record<string, { desktop: number[]; phone: number[] }>;

/** Whole-page screenshots for the scrolling walkthrough, with their pixel sizes. */
export function getTour(slug: string) {
  const sizes = (tourSizes as TourSizes)[slug];
  if (!sizes) return null;
  return {
    desktop: { src: `/work/${slug}/tour-desktop.webp`, width: sizes.desktop[0], height: sizes.desktop[1] },
    phone: { src: `/work/${slug}/tour-phone.webp`, width: sizes.phone[0], height: sizes.phone[1] },
  };
}
