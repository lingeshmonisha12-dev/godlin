import type { SiteContent } from "./types";

export const FALLBACK_SITE_URL = "https://lingesh.web.app";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  const value = raw && raw.trim().length > 0 ? raw.trim() : FALLBACK_SITE_URL;
  return value.replace(/\/+$/, "");
}

export const SITE: SiteContent = {
  name: "Lingesh",
  role: "Full-Stack Developer",
  wordmark: "LINGESH",
  title: "Lingesh — Full-Stack Developer & Digital Experience Builder",
  description:
    "Portfolio of Lingesh, a full-stack developer crafting fast, expressive web experiences and scalable software — from first pixel to production deploy.",
  keywords: [
    "Lingesh",
    "Full-Stack Developer",
    "Web Developer",
    "Portfolio",
    "UI Development",
    "Application Security",
    "Web Performance",
  ],
  canonicalUrl: getSiteUrl(),
  contactEmail: "hello@example.com",
  ogImage: "/images/showcase.jpg",
  socials: [
    {
      id: "github",
      label: "Github",
      handle: "@lingesh",
      href: "https://github.com/",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "Lingesh",
      href: "https://www.linkedin.com/",
    },
    {
      id: "instagram",
      label: "Instagram",
      handle: "@lingesh",
      href: "https://www.instagram.com/",
    },
    {
      id: "x",
      label: "Twitter",
      handle: "@lingesh",
      href: "https://x.com/",
    },
  ],
  hero: {
    kicker: "FULL-STACK DEVELOPER",
    captionLines: ["SCROLL TO", "EXPLORE THE", "FRAMES"],
    subtitle:
      "I design and engineer digital products where clean code meets considered motion — from the first pixel to the production deploy.",
    portraitSrc: "/images/portrait.webp",
    portraitAlt: "Monochrome mock portrait placeholder of Lingesh",
  },
  contact: {
    kicker: "LET'S BUILD SOMETHING REAL",
    heading: "GET IN TOUCH",
    intro:
      "Have a project, a role, or an idea worth shipping? Tell me a little about it — I read every message.",
    nameLabel: "NAME",
    emailLabel: "EMAIL",
    messageLabel: "MESSAGE",
    namePlaceholder: "Your name",
    emailPlaceholder: "you@example.com",
    messagePlaceholder: "Tell me about your project, timeline or idea...",
    submitLabel: "SEND MESSAGE",
    submittingLabel: "SENDING...",
    successTitle: "Message sent.",
    successBody:
      "Thanks, {name}. Your message is on its way — I'll get back to you soon.",
    resetLabel: "Send another message",
    errorMessage:
      "Something went wrong and your message wasn't sent. Please try again, or email hello@example.com.",
    unconfiguredTitle: "Contact form isn't connected yet",
    unconfiguredCopy:
      "This form isn't wired to a backend in this build. Email {email} or reach out on socials instead.",
    teaserLead: "LET'S",
    teaserTail: "COOK",
    imageSrc: "/images/showcase.jpg",
    imageAlt: "Monochrome mock editorial showcase image",
  },
  footer: {
    tagline: "Let's build something real.",
    contactLabel: "Start a conversation",
    copyright: "© 2026 Lingesh. All rights reserved.",
    wordmarkNote: "Full-stack developer — building for the web.",
  },
  preloaderLabel: "Loading portfolio",
  notFound: {
    title: "404",
    description:
      "This frame doesn't exist — but the rest of the reel does.",
    homeLabel: "Back to home",
  },
};
