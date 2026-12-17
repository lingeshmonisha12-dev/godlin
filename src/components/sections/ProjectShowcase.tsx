"use client";

import { useEffect, useRef, useState } from "react";
import { PROJECTS, PROJECTS_COPY } from "@/data/projects";
import { formatCounter } from "@/lib/format";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { ProjectLightbox } from "@/components/ui/ProjectLightbox";

function playSafely(video: HTMLVideoElement) {
  try {
    const result = video.play();
    if (result && typeof result.catch === "function") {
      result.catch(() => {
        // Autoplay was blocked or the source is unavailable; the poster stays.
      });
    }
  } catch {
    // Older browsers may throw synchronously; ignore.
  }
}

function pauseSafely(video: HTMLVideoElement) {
  try {
    video.pause();
  } catch {
    // Ignore pause errors on unloaded media.
  }
}

export function ProjectShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reelRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [pinned, setPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !reelRef.current || !trackRef.current) {
        return;
      }
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const reel = reelRef.current;
          const track = trackRef.current;
          if (!reel || !track) return;

          setPinned(true);
          const getDistance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth + 48);

          const tween = gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: reel,
              start: "top top",
              end: () =>
                `+=${Math.max(1, getDistance()) + window.innerHeight * 0.15}`,
              pin: true,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          return () => {
            setPinned(false);
            tween.kill();
          };
        },
      );
      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  // Layout changes when pinned; recompute trigger positions afterwards.
  useEffect(() => {
    if (!pinned || typeof requestAnimationFrame !== "function") return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pinned]);

  // Play only the cards that are visible; catch blocked autoplay quietly.
  useEffect(() => {
    const root = viewportRef.current;
    if (!root) return;
    const videos = Array.from(
      root.querySelectorAll<HTMLVideoElement>("[data-project-video]"),
    );
    if (videos.length === 0) return;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = entry.target as HTMLVideoElement;
            if (entry.isIntersecting) playSafely(video);
            else pauseSafely(video);
          }
        },
        { threshold: 0.35 },
      );
      videos.forEach((video) => observer?.observe(video));
    }

    return () => {
      observer?.disconnect();
      videos.forEach(pauseSafely);
    };
  }, [pinned]);

  const activeProject = activeIndex !== null ? PROJECTS[activeIndex] ?? null : null;

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label={PROJECTS_COPY.sectionLabel}
      className="relative bg-ink text-paper"
    >
      {/* Intro panel */}
      <div className="relative overflow-hidden bg-paper px-5 pb-14 pt-24 text-ink md:px-10 md:pb-20 md:pt-32">
        <div className="flex items-center justify-between gap-4">
          <p className="label-xs flex items-center gap-2">
            <span aria-hidden="true" className="inline-block size-1.5 bg-ink" />
            {PROJECTS_COPY.sectionLabel}
          </p>
          <span className="font-mono text-[11px] tracking-[0.08em] text-ink/70">
            {formatCounter(PROJECTS.length)}
          </span>
        </div>

        <div className="mt-14 md:mt-20">
          <p
            aria-hidden="true"
            className="font-display text-[27vw] uppercase leading-[0.78] tracking-[-0.02em]"
          >
            {PROJECTS_COPY.introWord}
          </p>
        </div>

        <hr className="mt-10 border-ink/20 md:mt-14" />
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="label-xs text-ink/80">{PROJECTS_COPY.introCaption}</p>
          <span aria-hidden="true" className="text-lg leading-none">
            ↓
          </span>
        </div>
      </div>

      {/* Reel */}
      <section
        aria-label={PROJECTS_COPY.showcaseLabel}
        className="relative bg-ink text-paper"
      >
        <div
          ref={reelRef}
          className={
            pinned
              ? "relative flex h-[100svh] min-h-[600px] flex-col justify-center overflow-hidden bg-ink text-paper"
              : "relative overflow-hidden bg-ink py-16 text-paper md:py-24"
          }
        >
          <div className="flex items-end justify-between gap-4 px-5 pb-8 md:px-12 md:pb-10">
            <div>
              <p className="label-xs text-paper/55">
                {PROJECTS_COPY.showcaseLabel}
              </p>
              <h2 className="mt-2 font-display text-4xl uppercase leading-none md:text-6xl">
                {PROJECTS_COPY.showcaseHeading}
              </h2>
            </div>
            <p className="label-xs hidden text-paper/50 md:block">
              {PROJECTS_COPY.reelHint}
            </p>
          </div>

          <div
            ref={viewportRef}
            role="group"
            aria-label={PROJECTS_COPY.showcaseHeading}
            className={
              pinned
                ? "w-full overflow-hidden"
                : "no-scrollbar w-full snap-x snap-mandatory overflow-x-auto"
            }
          >
            <div
              ref={trackRef}
              className="flex w-max items-stretch gap-4 px-5 pb-2 md:gap-8 md:px-12"
            >
              {PROJECTS.map((project, index) => (
                <article key={project.id} className="shrink-0 snap-center">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={PROJECTS_COPY.cardAriaLabel.replace(
                      "{title}",
                      project.title,
                    )}
                    className="group relative block aspect-video w-[78vw] max-w-[420px] overflow-hidden bg-ink-soft text-left md:w-[54vw] md:max-w-[860px]"
                  >
                    <video
                      data-project-video
                      poster={project.poster}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      tabIndex={-1}
                      className="absolute inset-0 h-full w-full object-cover grayscale contrast-[1.05] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
                    >
                      <source
                        src={project.mobileVideo}
                        media="(max-width: 767px)"
                        type="video/mp4"
                      />
                      <source src={project.video} type="video/mp4" />
                    </video>
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-ink/10 transition-opacity duration-500 group-hover:opacity-90"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-5 pb-6 text-center md:gap-4 md:pb-9">
                      <span className="label-xs text-paper/60">
                        {String(index + 1).padStart(2, "0")} /{" "}
                        {String(PROJECTS.length).padStart(2, "0")}
                      </span>
                      <span className="font-heavy text-lg uppercase leading-tight tracking-[-0.01em] text-paper md:text-3xl">
                        {project.title}
                      </span>
                      <span className="label-xs inline-flex items-center gap-2 rounded-full border border-paper/55 px-4 py-2 text-paper transition-colors duration-300 group-hover:bg-paper group-hover:text-ink">
                        {PROJECTS_COPY.previewCta}
                        <span aria-hidden="true">↗</span>
                      </span>
                    </span>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {activeProject ? (
        <ProjectLightbox
          project={activeProject}
          onClose={() => setActiveIndex(null)}
        />
      ) : null}
    </section>
  );
}
