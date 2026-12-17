"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { SERVICES, SERVICES_COPY } from "@/data/services";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { ServiceOverlay } from "@/components/ui/ServiceOverlay";

export function Services() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;
      const q = gsap.utils.selector(sectionRef);

      if (headingRef.current) {
        gsap.from(q("[data-services-word]"), {
          yPercent: 32,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 88%",
          },
        });
      }

      if (cardsRef.current) {
        gsap.from(q("[data-service-card]"), {
          y: 46,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 85%",
          },
        });
      }
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-label="Services"
      className="relative overflow-hidden bg-mist px-5 py-24 text-ink md:px-10 md:py-36"
    >
      {/* Quote + support blocks */}
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <p className="max-w-[22ch] text-2xl leading-[1.25] tracking-[-0.01em] md:text-[28px]">
            {SERVICES_COPY.quote}
          </p>
          <p className="label-xs mt-4 text-ink/50">
            {SERVICES_COPY.quoteAttribution}
          </p>
        </div>
        <div className="md:col-span-7 md:pt-2">
          <hr className="border-ink/20" />
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            {SERVICES_COPY.support.map((block) => (
              <div key={block.label}>
                <h3 className="label-xs flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block size-1.5 bg-ink"
                  />
                  {block.label}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.6] text-ink/80">
                  {block.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Giant heading */}
      <div ref={headingRef} className="mt-20 md:mt-28">
        <p className="label-xs text-ink/50">{SERVICES_COPY.kicker}</p>
        <h2
          data-services-word
          className="mt-4 font-display text-[clamp(4.5rem,17.5vw,16rem)] uppercase leading-[0.8] tracking-[-0.02em]"
        >
          {SERVICES_COPY.heading}
        </h2>
      </div>

      {/* Cards */}
      <div
        ref={cardsRef}
        className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 xl:grid-cols-4"
      >
        {SERVICES.map((service, index) => (
          <article
            key={service.id}
            data-service-card
            className="flex flex-col border border-ink/15 bg-white/55 p-5 transition-colors duration-300 hover:bg-white md:p-6"
          >
            <h3 className="text-xl font-medium leading-[1.2] tracking-[-0.015em] md:text-[22px]">
              {service.title}
            </h3>
            <p className="mt-2 font-mono text-[11px] tracking-[0.04em] text-ink/45">
              ({String(index + 1).padStart(2, "0")} —{" "}
              {String(SERVICES.length).padStart(2, "0")})
            </p>
            <p className="mt-5 text-[14.5px] leading-[1.6] text-ink/75">
              {service.summary}
            </p>

            <div className="mt-auto pt-8">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-smoke">
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 768px) 45vw, 90vw"
                  className="object-cover grayscale transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105"
                />
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={SERVICES_COPY.openAriaLabel.replace(
                  "{title}",
                  service.title,
                )}
                className="mt-5 inline-flex items-center gap-1.5 border-b border-ink/40 pb-0.5 text-sm font-medium transition-colors duration-300 hover:border-ink"
              >
                {SERVICES_COPY.readMoreLabel}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {activeIndex !== null ? (
        <ServiceOverlay
          services={SERVICES}
          activeIndex={activeIndex}
          onSelect={setActiveIndex}
          onClose={() => setActiveIndex(null)}
        />
      ) : null}
    </section>
  );
}
