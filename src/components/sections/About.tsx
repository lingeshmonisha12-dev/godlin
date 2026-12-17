"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ABOUT } from "@/data/about";
import type { AboutImage } from "@/data/types";

function Thumb({ item }: { item: AboutImage }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const quickX = useRef<((v: number) => void) | null>(null);
  const quickY = useRef<((v: number) => void) | null>(null);
  const open = useRef(false);

  useEffect(() => {
    const el = thumb.current;
    if (!el) return;
    quickX.current = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    quickY.current = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
  }, []);

  return (
    <span
      ref={wrap}
      className="about-inline-thumb-wrap"
      onMouseEnter={() => {
        const el = thumb.current;
        if (!el) return;
        open.current = true;
        gsap.to(el, { scale: 2.15, duration: 0.38, ease: "power3.out", overwrite: "auto" });
      }}
      onMouseMove={(e) => {
        const w = wrap.current;
        if (!w || !quickX.current || !quickY.current) return;
        const r = w.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        quickX.current(26 * nx);
        quickY.current(18 * ny);
      }}
      onMouseLeave={() => {
        const el = thumb.current;
        if (!el) return;
        open.current = false;
        quickX.current?.(0);
        quickY.current?.(0);
        gsap.to(el, { scale: 1, duration: 0.45, ease: "power3.out", overwrite: "auto" });
      }}
      onClick={() => {
        if (!window.matchMedia("(hover: none)").matches) return;
        const el = thumb.current;
        if (!el) return;
        open.current = !open.current;
        gsap.to(el, {
          scale: open.current ? 1.85 : 1,
          duration: 0.38,
          ease: "power3.out",
          overwrite: "auto",
        });
      }}
    >
      <span ref={thumb} className="about-inline-thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.src} alt={item.alt} className="about-inline-thumb-img" loading="lazy" />
      </span>
    </span>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);
  const [t1, t2, t3] = ABOUT.images;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current;
        if (!el) return;
        const lines = gsap.utils.toArray<HTMLElement>(".about-mline", el);
        const blocks = gsap.utils.toArray<HTMLElement>(".about-block", el);
        const rules = gsap.utils.toArray<HTMLElement>(".about-line", el);
        const tweens: gsap.core.Tween[] = [];
        rules.forEach((r) => {
          tweens.push(
            gsap.fromTo(
              r,
              { scaleX: 0, transformOrigin: "left center" },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: r,
                  start: "top 94%",
                  end: "top 70%",
                  scrub: 0.4,
                  invalidateOnRefresh: true,
                },
              },
            ),
          );
        });
        lines.forEach((l) => {
          tweens.push(
            gsap.fromTo(
              l,
              { y: 42, opacity: 0.08, scale: 0.985 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: l,
                  start: "top 94%",
                  end: "top 56%",
                  scrub: 0.45,
                  invalidateOnRefresh: true,
                },
              },
            ),
          );
        });
        blocks.forEach((b) => {
          tweens.push(
            gsap.fromTo(
              b,
              { y: 24, opacity: 0.1 },
              {
                y: 0,
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: b,
                  start: "top 95%",
                  end: "top 72%",
                  scrub: 0.4,
                  invalidateOnRefresh: true,
                },
              },
            ),
          );
        });
        return () => {
          tweens.forEach((t) => {
            t.scrollTrigger?.kill();
            t.kill();
          });
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="about-section" aria-label="About Me and Experience">
      <span id="experience" className="about-anchor" aria-hidden="true" />
      <h2 className="sr-only">About Me and Experience</h2>
      <div className="about-container">
        <header className="about-header">
          <span className="about-header-rule about-line" aria-hidden="true" />
          <span className="about-header-label">{ABOUT.label}</span>
        </header>
        <div className="about-manifesto">
          <div className="about-manifesto-lines" aria-label="About manifesto">
            <div className="about-mline about-mline-1">
              <span className="about-w-light">I BUILD AND SHIP </span>
              <Thumb item={t1} />
            </div>
            <div className="about-mline about-mline-2">
              <span className="about-w-bold">DIGITAL PRODUCTS FROM</span>
            </div>
            <div className="about-mline about-mline-3">
              <Thumb item={t2} />
              <span className="about-w-bold"> WEB EXPERIENCES </span>
              <span className="about-w-light">TO</span>
            </div>
            <div className="about-mline about-mline-4">
              <span className="about-w-bold">APPLICATION SECURITY</span>
            </div>
            <div className="about-mline about-mline-5">
              <span className="about-w-light">TURNING </span>
              <span className="about-w-bold">COMPLEX IDEAS </span>
              <Thumb item={t3} />
            </div>
          </div>
          <div className="about-manifesto-lower">
            <div className="about-manifesto-tail">
              <div className="about-mline about-mline-6">
                <span className="about-w-light">INTO SCALABLE</span>
              </div>
              <div className="about-mline about-mline-7">
                <span className="about-w-light">SOFTWARE</span>
              </div>
            </div>
          </div>
        </div>
        <aside className="about-info-bottom" aria-label={ABOUT.asideLabel}>
          <p className="about-block about-info-para">
            {ABOUT.bio.map((seg, i) =>
              seg.type === "text" ? (
                <Fragment key={i}>{seg.text}</Fragment>
              ) : (
                <a
                  key={i}
                  href={seg.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-project-link"
                >
                  <span>{seg.text}</span>
                  <span className="about-project-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ),
            )}
          </p>
        </aside>
      </div>
    </section>
  );
}
