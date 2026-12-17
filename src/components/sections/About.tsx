"use client";

import Image from "next/image";
import { useRef } from "react";
import { ABOUT } from "@/data/about";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

export function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manifestoRef = useRef<HTMLDivElement | null>(null);
  const imagesRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;
      const q = gsap.utils.selector(sectionRef);

      if (manifestoRef.current) {
        const lines = q("[data-manifesto-line]");
        if (lines.length > 0) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: "top 82%",
              end: "bottom 48%",
              scrub: 0.6,
            },
          });
          lines.forEach((line, index) => {
            tl.fromTo(
              line,
              { opacity: 0.15, y: 36 },
              { opacity: 1, y: 0, ease: "none", duration: 0.5 },
              index * 0.32,
            );
          });
        }
      }

      if (imagesRef.current) {
        gsap.from(q("[data-about-image]"), {
          y: 44,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: imagesRef.current,
            start: "top 88%",
          },
        });
      }
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="About Me and Experience"
      className="relative bg-mist px-5 py-24 text-ink md:px-10 md:py-36"
    >
      <span id="experience" aria-hidden="true" className="absolute top-0" />

      <div className="flex items-center gap-6 md:gap-12">
        <hr className="flex-1 border-ink/30" />
        <p className="label-xs shrink-0 text-right">{ABOUT.label}</p>
      </div>

      <div ref={manifestoRef} className="relative mt-16 md:mt-24">
        <h2 className="sr-only">{ABOUT.heading}</h2>
        <p className="font-display text-[clamp(2.7rem,7.5vw,7.3rem)] uppercase leading-[0.94] tracking-[-0.01em]">
          {ABOUT.manifesto.map((line, index) => (
            <span
              key={line}
              data-manifesto-line
              className={`block will-change-transform ${
                index % 2 === 1 ? "text-ink/25" : "text-ink"
              }`}
            >
              {line}
            </span>
          ))}
        </p>
      </div>

      <div
        ref={imagesRef}
        className="relative mt-12 grid grid-cols-3 items-start gap-2 md:mt-16 md:gap-6"
      >
        {ABOUT.images.map((image, index) => (
          <div
            key={image.src}
            data-about-image
            className={`relative aspect-[4/3] overflow-hidden bg-smoke ${
              index === 1 ? "md:translate-y-10" : ""
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 30vw, 33vw"
              className="object-cover grayscale transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04]"
            />
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-12 md:mt-28 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <p className="max-w-[54ch] text-[15px] leading-[1.65] text-ink/85 md:text-lg md:leading-[1.65]">
            {ABOUT.bio.map((segment, index) =>
              segment.type === "text" ? (
                <span key={index}>{segment.text}</span>
              ) : (
                <a
                  key={index}
                  href={segment.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-baseline gap-0.5 font-medium text-ink underline decoration-ink/40 underline-offset-4 transition-colors duration-300 hover:decoration-ink"
                >
                  {segment.text}
                  <span aria-hidden="true" className="text-[0.85em]">
                    ↗
                  </span>
                </a>
              ),
            )}
          </p>
        </div>

        <aside
          aria-label={ABOUT.asideLabel}
          className="md:col-span-4 md:col-start-9"
        >
          <p className="label-xs text-ink/55">{ABOUT.asideLabel}</p>
          <dl className="mt-5 border-y border-ink/15">
            {ABOUT.asideItems.map((item) => (
              <div
                key={item.term}
                className="grid grid-cols-[84px_1fr] gap-4 border-b border-ink/15 py-3.5 last:border-b-0 md:grid-cols-[96px_1fr]"
              >
                <dt className="label-xs pt-0.5 text-ink/50">{item.term}</dt>
                <dd className="text-sm leading-relaxed text-ink/85">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}
