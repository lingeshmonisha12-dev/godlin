"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { SERVICES_COPY } from "@/data/services";
import type { Service } from "@/data/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], video[controls], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function ServiceOverlay({
  services,
  activeIndex,
  onSelect,
  onClose,
}: {
  services: Service[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const active = services[activeIndex] ?? services[0];

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused) previouslyFocused.focus();
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !dialogRef.current) return;
      gsap.from(dialogRef.current, {
        y: 36,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
      });
    },
    { scope: dialogRef },
  );

  if (!active) return null;

  return (
    <div
      data-testid="service-overlay-backdrop"
      className="fixed inset-0 z-[90] flex bg-ink/70 backdrop-blur-sm md:overflow-y-auto md:p-6 lg:p-10"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={active.title}
        className="relative flex min-h-[100dvh] w-full flex-col overflow-y-auto bg-mist text-ink md:mx-auto md:min-h-0 md:max-w-6xl md:shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-ink/15 px-5 py-4 md:px-10 md:py-6">
          <p className="label-xs flex items-center gap-2">
            <span aria-hidden="true" className="inline-block size-1.5 bg-ink" />
            {SERVICES_COPY.heading}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={SERVICES_COPY.overlayCloseLabel}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-ink/40 text-lg transition-colors duration-300 hover:bg-ink hover:text-mist"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="grid flex-1 gap-10 px-5 py-8 md:grid-cols-12 md:gap-10 md:px-10 md:py-12">
          {/* Roman tab rail */}
          <div className="md:col-span-2">
            <p className="label-xs text-ink/50">
              {SERVICES_COPY.overlayTabsLabel}
            </p>
            <div
              role="group"
              aria-label={SERVICES_COPY.overlayTabsLabel}
              className="mt-3 flex flex-wrap gap-2 md:mt-4 md:flex-col md:gap-0"
            >
              {services.map((service, index) => {
                const selected = index === activeIndex;
                return (
                  <button
                    key={service.id}
                    type="button"
                    aria-label={`Show ${service.title}`}
                    aria-pressed={selected}
                    onClick={() => onSelect(index)}
                    className={`flex items-center gap-3 border px-4 py-2 text-left font-display text-xl transition-colors duration-300 md:border-x-0 md:border-t-0 md:border-b md:border-ink/15 md:px-0 md:py-3 md:text-2xl ${
                      selected
                        ? "border-ink bg-ink text-mist md:bg-transparent md:text-ink"
                        : "border-ink/15 text-ink/45 hover:text-ink"
                    }`}
                  >
                    <span>{service.roman}</span>
                    <span className="hidden text-[10px] font-semibold uppercase tracking-[0.08em] text-inherit md:inline">
                      {service.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active service copy */}
          <div className="md:col-span-6">
            <p className="label-xs text-ink/50">{active.label}</p>
            <h2 className="mt-4 font-display text-5xl uppercase leading-[0.9] tracking-[-0.01em] md:text-7xl">
              {active.title}
            </h2>
            <p className="mt-5 font-serif text-xl italic text-ink/70 md:text-2xl">
              {active.tagline}
            </p>
            <p className="mt-7 text-lg leading-[1.55] text-ink/90">
              {active.intro}
            </p>
            <p className="mt-4 text-[15px] leading-[1.7] text-ink/75">
              {active.details}
            </p>

            <p className="label-xs mt-9 text-ink/50">
              {SERVICES_COPY.capabilitiesLabel}
            </p>
            <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {active.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 text-[15px] leading-snug text-ink/85"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.45rem] inline-block size-1.5 shrink-0 bg-ink"
                  />
                  {capability}
                </li>
              ))}
            </ul>
          </div>

          {/* Visual */}
          <div className="md:col-span-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-smoke md:aspect-[4/5]">
              <Image
                src={active.image}
                alt={active.imageAlt}
                fill
                sizes="(min-width: 768px) 32vw, 100vw"
                className="object-cover grayscale"
              />
            </div>
            <p className="label-xs mt-4 text-ink/50">
              ({String(activeIndex + 1).padStart(2, "0")} —{" "}
              {String(services.length).padStart(2, "0")})
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              {active.summary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
