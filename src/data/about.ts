import type { AboutContent } from "./types";

export const ABOUT: AboutContent = {
  heading: "About & Experience",
  label: "THE PERSON BEHIND THE CODE",
  manifesto: [
    "I BUILD AND SHIP",
    "DIGITAL PRODUCTS —",
    "FROM WEB EXPERIENCES",
    "TO APPLICATION SECURITY,",
    "TURNING COMPLEX IDEAS",
    "INTO SCALABLE SOFTWARE.",
  ],
  images: [
    {
      src: "/images/about-1.jpg",
      alt: "Mock monochrome workspace image with a desk and screen",
    },
    {
      src: "/images/about-2.jpg",
      alt: "Mock grayscale close-up of code on a monitor",
    },
    {
      src: "/images/about-3.jpg",
      alt: "Mock monochrome sketch of a software architecture diagram",
    },
  ],
  bio: [
    {
      type: "text",
      text: "I'm Lingesh, a full-stack developer who likes the whole stack: thoughtful interfaces, dependable APIs and the quiet engineering that keeps both fast. I care about the details most people never notice — the timing of a transition, the clarity of an error message, the weight of a word.",
    },
    {
      type: "text",
      text: " Right now this site runs on clearly-labelled mock content; explore ",
    },
    {
      type: "link",
      text: "a sample project",
      href: "https://example.com/",
    },
    {
      type: "text",
      text: " to preview how real case studies will appear here soon.",
    },
  ],
  asideLabel: "Experience and Focus",
  asideItems: [
    {
      term: "Focus",
      detail: "Full-stack web, UI engineering and application security",
    },
    {
      term: "Approach",
      detail: "Design-minded, performance-first and detail-obsessed",
    },
    {
      term: "Currently",
      detail: "Open to freelance projects and full-time opportunities",
    },
    {
      term: "Working",
      detail: "Remotely with teams across time zones",
    },
  ],
};
