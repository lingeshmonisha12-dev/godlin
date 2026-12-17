"use client";

import { useLenis } from "lenis/react";
import { useRef, type MouseEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SITE } from "@/data/site";

const SERVICE_LINKS = [
  "Web Development",
  "Full-Stack Development",
  "UI & Website Redesign",
  "Dashboards & Admin Panels",
].map((label) => ({ label, href: "#services" }));

const EXPLORE_LINKS = [
  { label: "Selected Work", href: "#projects" },
  { label: "About & Experience", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];

const ICONS: Record<string, ReactNode> = {
  instagram: (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="3.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="8" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11.5" cy="4.5" r="0.8" fill="currentColor" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path
        d="M12.6 2h2.1l-4.6 5.3L15.5 14h-4.2l-3.3-4.3L4.2 14H2.1l4.9-5.6L1.8 2h4.3l3 4 3.5-4Zm-.7 10.8h1.2L5.5 3.1H4.2l7.7 9.7Z"
        fill="currentColor"
      />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <rect x="2.2" y="6" width="2.4" height="7.8" fill="currentColor" />
      <circle cx="3.4" cy="3.4" r="1.4" fill="currentColor" />
      <path
        d="M6.6 6h2.3v1.1c.5-.8 1.4-1.3 2.5-1.3 1.9 0 2.8 1.2 2.8 3.2v4.8h-2.4V9.6c0-1-.4-1.7-1.4-1.7-.9 0-1.4.6-1.4 1.7v4.2H6.6V6Z"
        fill="currentColor"
      />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path
        d="M8 1.5a6.5 6.5 0 0 0-2.05 12.67c.32.06.44-.14.44-.31v-1.1c-1.8.39-2.18-.87-2.18-.87-.3-.75-.72-.95-.72-.95-.59-.4.04-.39.04-.39.65.05 1 .67 1 .67.58 1 1.52.71 1.9.54.06-.42.23-.71.41-.87-1.44-.16-2.95-.72-2.95-3.2 0-.71.25-1.29.67-1.74-.07-.16-.29-.82.06-1.72 0 0 .55-.17 1.79.67a6.2 6.2 0 0 1 3.26 0c1.24-.84 1.79-.67 1.79-.67.35.9.13 1.56.06 1.72.42.45.67 1.03.67 1.74 0 2.49-1.51 3.04-2.96 3.2.23.2.44.6.44 1.21v1.79c0 .17.12.37.45.31A6.5 6.5 0 0 0 8 1.5Z"
        fill="currentColor"
      />
    </svg>
  ),
};

// Pills in the reference order: Instagram, X, LinkedIn, GitHub.
const PILL_ORDER = ["instagram", "x", "linkedin", "github"];

export function Footer() {
  const lenis = useLenis();
  const wrap = useRef<HTMLDivElement>(null);
  const wordmark = SITE.wordmark;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = wrap.current;
        if (!el) return;
        const chars = gsap.utils.toArray<HTMLElement>(".footer-wordmark-char", el);
        const tl = gsap.timeline({ paused: true });
        tl.fromTo(
          chars,
          { yPercent: 115, opacity: 0 },
          { yPercent: 14, opacity: 1, duration: 0.85, stagger: 0.055, ease: "power3.out", force3D: true },
        );
        tl.pause(0);
        let played = false;
        const io = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting && !played) {
              played = true;
              tl.restart();
            } else if (!entry.isIntersecting && played) {
              played = false;
              tl.pause(0);
            }
          },
          { threshold: 0.08 },
        );
        io.observe(el);
        return () => {
          io.disconnect();
          tl.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: wrap },
  );

  const go = (e: MouseEvent, href: string) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (target && lenis) {
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement);
    }
  };

  const pills = PILL_ORDER.map((id) => SITE.socials.find((s) => s.id === id)).filter(
    (s): s is NonNullable<typeof s> => Boolean(s),
  );

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="footer-card">
        <div className="footer-top">
          <p className="footer-tagline">
            Your full-stack &amp;
            <br />
            security partner
          </p>
          <a href="#contact" className="footer-contact-pill" onClick={(e) => go(e, "#contact")}>
            Contact
          </a>
        </div>
        <div className="footer-columns">
          <div className="footer-col">
            <h3 className="footer-col-heading">Services</h3>
            <ul className="footer-link-list">
              {SERVICE_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="footer-text-link" onClick={(e) => go(e, l.href)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h3 className="footer-col-heading">Explore</h3>
            <ul className="footer-link-list">
              {EXPLORE_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="footer-text-link" onClick={(e) => go(e, l.href)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col footer-col--social">
            <h3 className="footer-col-heading">Say hello!</h3>
            <div className="footer-social-pills">
              {pills.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-pill"
                >
                  <span className="footer-social-icon">{ICONS[s.id]}</span>
                  <span>{s.id === "linkedin" ? s.label : s.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
        <div ref={wrap} className="footer-wordmark-wrap" aria-hidden="true">
          <span className="footer-wordmark">
            {wordmark.split("").map((ch, i) => (
              <span key={i} className="footer-wordmark-char">
                {ch}
              </span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
