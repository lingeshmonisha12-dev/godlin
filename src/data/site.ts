import type { SiteContent } from "./types";

export const FALLBACK_SITE_URL = "https://lingesh.web.app";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  const value = raw && raw.trim().length > 0 ? raw.trim() : FALLBACK_SITE_URL;
  return value.replace(/\/+$/, "");
}

export const SITE: SiteContent = {
  name: "Lingesh",
  role: "Video Editor & Graphic Designer",
  wordmark: "LINGESH",
  title: "Lingesh — Video Editor & Graphic Designer",
  description: "Explore Lingesh’s video edits, motion graphics and graphic design for reels, YouTube, brand campaigns and social media.",
  keywords: ["Lingesh", "Video Editing", "Graphic Design", "Motion Graphics", "Social Media Content", "Reels", "YouTube Thumbnails"],
  canonicalUrl: getSiteUrl(),
  contactEmail: "hello@example.com",
  ogImage: "/lingesh.webp",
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
    kicker: "VIDEO EDITOR & GRAPHIC DESIGNER",
    captionLines: ["VIDEO EDITOR", "& GRAPHIC", "DESIGNER"],
    subtitle: "I cut footage, animate type and design graphics for creators and brands.",
    portraitSrc: "/lingesh.webp",
    portraitAlt: "Lingesh wearing sunglasses outdoors in golden sunlight",
  },
  contact: {
    kicker: "VIDEO EDITING & GRAPHIC DESIGN",
    heading: "START A PROJECT",
    intro:
      "Tell me what you want to create, where it will appear and when you need it.",
    nameLabel: "NAME",
    emailLabel: "EMAIL",
    messageLabel: "MESSAGE",
    namePlaceholder: "Your name",
    emailPlaceholder: "you@example.com",
    messagePlaceholder: "What do you need, where will it run, and when is it due?",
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
      "For editing or design enquiries, email {email} with your brief and deadline.",
    teaserLead: "LET'S",
    teaserTail: "CREATE",
    imageSrc: "/images/showcase.jpg",
    imageAlt: "Monochrome mock editorial showcase image",
  },
  footer: {
    tagline: "Video editing & graphic design.",
    contactLabel: "Start a conversation",
    copyright: "© 2026 Lingesh. All rights reserved.",
    wordmarkNote: "Video editor & graphic designer.",
  },
  preloaderLabel: "Loading portfolio",
  notFound: {
    title: "404",
    description:
      "This frame doesn't exist — but the rest of the reel does.",
    homeLabel: "Back to home",
  },
};
