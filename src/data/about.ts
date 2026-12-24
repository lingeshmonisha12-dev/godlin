import type { AboutContent } from "./types";

export const ABOUT: AboutContent = {
  heading: "About & Experience",
  label: "BEHIND THE EDIT",
  manifesto: [
    "I EDIT VIDEO",
    "AND DESIGN GRAPHICS",
    "FROM FIRST CUT TO",
    "FINAL FRAME.",
    "I MATCH THE RHYTHM",
    "OF EACH CUT",
    "TO THE STORY."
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
    { type: "text", text: "I’m Lingesh, a video editor and graphic designer. I love the moment a cut lands on a beat, or a line of type changes how a scene feels. I edit reels and longer videos, then design the covers, titles and social posts that go with them. " },
    { type: "link", text: "Explore my services", href: "#services" },
    { type: "text", text: "." },
  ],
  asideLabel: "Experience and Focus",
  asideItems: [
    {
      term: "Focus",
      detail: "Video editing, motion graphics and graphic design",
    },
    {
      term: "Approach",
      detail: "Story first, then rhythm, colour and type",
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
