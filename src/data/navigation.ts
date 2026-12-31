import { SERVICES } from "./services";
import { SITE } from "./site";
import type { FooterCopy, NavLink } from "./types";

export type FooterColumn = {
  heading: string;
  links: NavLink[];
};

export const EXPLORE_LINKS: NavLink[] = [
  { label: "Selected Work", href: "#projects" },
  { label: "About & Experience", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Services",
    links: SERVICES.map((service) => ({
      label: service.title,
      href: "#services",
    })),
  },
  {
    heading: "Explore",
    links: EXPLORE_LINKS,
  },
  {
    heading: "Say hello!",
    links: SITE.socials.map((social) => ({
      label: social.handle,
      href: social.href,
    })),
  },
];

export type { FooterCopy };
