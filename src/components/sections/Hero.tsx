"use client";

import { useRef } from "react";
import { SITE } from "@/data/site";
import { PROJECTS } from "@/data/projects";
import { formatCounter } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { PortraitParticles } from "@/components/ui/PortraitParticles";

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;
      const q = gsap.utils.selector(sectionRef);
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(
        q("[data-hero-card]"),
        { y: 70, opacity: 0, rotate: 0, duration: 1.25 },
        0,
      )
        .from(
          q("[data-hero-letter]"),
          { yPercent: 46, opacity: 0, duration: 1, stagger: 0.055 },
          0.12,
        )
        .from(
          q("[data-hero-caption]"),
          { opacity: 0, x: -18, duration: 0.9 },
          0.55,
        )
        .from(q("[data-hero-counter]"), { opacity: 0, duration: 0.9 }, 0.7)
        .from(
          q("[data-hero-meta]"),
          { opacity: 0, y: 12, duration: 0.8, stagger: 0.08 },
          0.65,
        );
      return () => {
        tl.kill();
      };
    },
    { scope: sectionRef },
  );

  const letters = SITE.wordmark.split("");

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={`${SITE.name} — ${SITE.role}`}
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-paper text-ink"
    >
      {/* Kicker */}
      <p
        data-hero-meta
        className="label-xs absolute left-5 top-6 z-30 flex items-center gap-2 md:left-10 md:top-8"
      >
        <span
          aria-hidden="true"
          className="inline-block size-1.5 rounded-full bg-ink"
        />
        {SITE.hero.kicker}
      </p>

      {/* Giant wordmark */}
      <h1
        aria-label={SITE.wordmark}
        className="pointer-events-none absolute left-1/2 top-[47%] z-[5] flex w-max -translate-x-1/2 select-none items-start justify-center whitespace-nowrap font-display text-[33vw] uppercase leading-[0.78] tracking-[-0.02em] md:bottom-0 md:left-0 md:top-auto md:w-full md:translate-x-0 md:translate-y-[24%] md:justify-between md:px-[1.5vw] md:text-[27vw]"
      >
        {letters.map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            data-hero-letter
            aria-hidden="true"
            className="inline-block"
          >
            {letter}
          </span>
        ))}
      </h1>

      {/* Portrait card */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <div
          data-hero-card
          className="pointer-events-auto absolute right-[13vw] top-[29%] w-[47vw] max-w-[196px] -rotate-[5deg] md:left-1/2 md:right-auto md:top-[50%] md:w-[min(37vw,470px)] md:max-w-none md:-translate-x-1/2 md:-translate-y-[52%]"
        >
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute inset-0 translate-x-[9%] translate-y-[7%] border border-ink/35"
            />
            <div className="relative aspect-[0.97] w-full overflow-hidden bg-smoke">
              <PortraitParticles
                src={SITE.hero.portraitSrc}
                alt={SITE.hero.portraitAlt}
              />
            </div>
          </div>
        </div>

        {/* Caption */}
        <p
          data-hero-caption
          className="absolute left-[29vw] top-[36%] z-20 w-[84px] font-heavy text-[10px] uppercase leading-[0.98] tracking-[-0.01em] md:left-[calc(50%-22.5vw)] md:top-[57%] md:w-[140px] md:text-[17px]"
        >
          {SITE.hero.captionLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>

        {/* Counter */}
        <p
          data-hero-counter
          className="absolute right-[13px] top-[26%] z-20 origin-top-left rotate-90 text-[9px] font-medium tracking-[0.04em] md:right-auto md:left-[calc(50%+19vw)] md:top-[37%] md:text-[11px]"
        >
          {formatCounter(PROJECTS.length)}
        </p>

        {/* Subtitle */}
        <p
          data-hero-meta
          className="absolute left-5 top-[63%] z-20 w-[62%] text-[12px] leading-[1.45] text-ink/70 md:left-[calc(50%-22.5vw)] md:top-[calc(57%+86px)] md:w-[190px]"
        >
          {SITE.hero.subtitle}
        </p>
      </div>
    </section>
  );
}
