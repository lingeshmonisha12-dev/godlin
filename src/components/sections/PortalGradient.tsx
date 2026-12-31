"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Black → paper gradient sheet that scrolls up between the reel and About. */
export function PortalGradient() {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const host = root.current;
        const el = sheet.current;
        if (!host || !el) return;
        const tween = gsap.fromTo(
          el,
          { yPercent: 0 },
          {
            yPercent: -54.5,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: host,
              start: "top 15%",
              end: "bottom 85%",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        );
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        const host = root.current;
        const el = veil.current;
        if (!host || !el) return;
        const tween = gsap.fromTo(
          el,
          { opacity: 0.92 },
          {
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: host,
              start: "top 85%",
              end: "bottom 55%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="portal-gradient-transition" aria-hidden="true">
      <div ref={sheet} className="portal-gradient-sheet" />
      <div ref={veil} className="portal-gradient-mobile-veil" />
    </div>
  );
}
