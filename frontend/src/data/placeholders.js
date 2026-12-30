/**
 * Single place to swap the fest logo, quiz posters, and default copy.
 *
 * - Logo / favicon: replace `frontend/public/assets/logo.svg`
 * - Quiz posters:   replace `frontend/public/assets/quiz-1.svg` ... `quiz-4.svg`
 * - Copy:           edit the strings below
 *
 * If you change a file name or extension, update the paths here too.
 */

export const ASSETS = {
  logo: "/assets/Gyanartha_Logo.svg",
  posters: {
    "quiz-1": "/assets/quiz-1.svg",
    "quiz-2": "/assets/quiz-2.svg",
    "quiz-3": "/assets/quiz-3.svg",
    "quiz-4": "/assets/quiz-4.svg",
  },
};

export const FEST = {
  name: "Gyanartha Quiz Fest",
  year: "2027",
  host: "Gyanartha Quiz Club · Government Engineering College, Thrissur",
  eyebrow: "GEC Thrissur presents",
  tagline: "Two days. Four quizzes. One stage for the curious.",
  description:
    "A two-day inter-college quiz festival open to school students, college students, and working professionals. Register as a team of 1 to 4 and compete across four curated quizzes.",
  defaultDates: "March 2027 (Dates TBD)",
  defaultVenue: "Government Engineering College, Thrissur",
  primaryCta: "Register Team",
  secondaryCta: "View Quizzes",
  registerCta: "Register for this quiz",
  closedLabel: "Registration closed",
  mobileBarNote: "Teams of 1–4 · Multiple quizzes allowed",
  mobileBarCta: "Register Now",
  facts: [
    { label: "Format", value: "2 days · 4 quizzes" },
    { label: "Team size", value: "1–4 members" },
    { label: "Open to", value: "School, college & professionals" },
  ],
  stepsTitle: "How registration works",
  stepsSubtitle: "Three simple steps — your spot is confirmed once the payment is verified.",
  steps: [
    {
      number: "1",
      title: "Pick Quizzes",
      description:
        "Choose one or more quizzes from the Day 1 and Day 2 schedule. Your total fee updates live.",
    },
    {
      number: "2",
      title: "Pay via UPI & Enter UTR",
      description:
        "Pay the total fee to the displayed UPI ID, then enter the UTR / transaction ID and optionally attach a screenshot.",
    },
    {
      number: "3",
      title: "Get Confirmed",
      description:
        "Our team verifies your payment. You'll receive your registration code and the participants' WhatsApp link by email.",
    },
  ],
  scheduleTitle: "Four quizzes across two days",
  scheduleSubtitle: "Pick your favourites — you can register for more than one quiz with the same team.",
  dayLabels: {
    1: "Day 1",
    2: "Day 2",
  },
  feeLabel: "Entry fee",
  freeLabel: "Free",
  prizeLabel: "Prize pool",
  quizmasterLabel: "Quizmaster",
  slotLabel: "Slot",
  tbd: "TBD",
  quizTitleFallback: "Quiz title coming soon",
  quizDescriptionFallback: "Details coming soon.",
  scheduleEmpty: "Quiz schedule will be announced soon.",
  loadError: "Could not load the latest details. Please try again.",
  loading: "Loading…",
  quizClosedNote: "Registration for this quiz is currently closed.",
  registrationsClosedNote: "Registrations are currently closed. Follow our updates and check back soon.",
  footerNote: "Spectator entry is free. Bring your friends along!",
  adminLinkLabel: "Admin",
  audienceNote: "Audience attendance is free for all quiz sessions.",
  // TODO: replace with the real club contact details
  contact: {
    email: "gyanartha.quizclub@example.com",
    phones: ["+91 90000 00000", "+91 90000 00001"],
  },
};

export function posterForQuiz(quiz) {
  const slug = quiz?.slug;
  if (slug && ASSETS.posters[slug]) {
    return ASSETS.posters[slug];
  }
  const id = Number(quiz?.id);
  if (Number.isInteger(id) && id >= 1 && id <= 4) {
    return `/assets/quiz-${id}.svg`;
  }
  return ASSETS.posters["quiz-1"];
}
