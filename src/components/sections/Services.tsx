"use client";

import { useLenis } from "lenis/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SERVICES } from "@/data/services";

const DEFAULT_CLIP = "inset(20% 70% 20% 4%)";

function clipFor(el: Element | null | undefined): string {
  if (!el) return DEFAULT_CLIP;
  const r = el.getBoundingClientRect();
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  const top = Math.max(0, (r.top / h) * 100);
  const right = Math.max(0, ((w - r.right) / w) * 100);
  const bottom = Math.max(0, ((h - r.bottom) / h) * 100);
  const left = Math.max(0, (r.left / w) * 100);
  return `inset(${top.toFixed(2)}% ${right.toFixed(2)}% ${bottom.toFixed(2)}% ${left.toFixed(2)}%)`;
}

function expandedTitle(title: string): string {
  // Reference breaks long titles across lines in the overlay.
  const map: Record<string, string> = {
    "Web Development": "WEB\nDEVELOPMENT",
    "Full-Stack Development": "FULL-STACK\nDEVELOPMENT",
    "UI Development & Website Redesign": "UI DEVELOPMENT\n& WEBSITE\nREDESIGN",
    "Dashboard & Admin Panel Development": "DASHBOARD &\nADMIN PANEL\nDEVELOPMENT",
  };
  return map[title] ?? title.toUpperCase();
}

export function Services() {
  const root = useRef<HTMLElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const slide = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [hovered, setHovered] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [fromClip, setFromClip] = useState(DEFAULT_CLIP);
  const locked = useRef(false);
  const wheelAcc = useRef(0);
  const touchY = useRef<number | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current;
        if (!el) return;
        const heading = el.querySelector(".services-heading");
        const items = gsap.utils.toArray<HTMLElement>(
          ".services-intro-quote, .services-support-block, .services-top-rule",
          el,
        );
        gsap.set(heading, { y: 36, opacity: 0 });
        gsap.set(items, { y: 18, opacity: 0 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 76%",
            toggleActions: "play none none none",
            once: true,
          },
        });
        tl.to(items, { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: "power2.out" }).to(
          heading,
          { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
          0.08,
        );
        return () => {
          tl.kill();
        };
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = root.current;
        if (!el) return;
        const showcase = el.querySelector(".services-showcase");
        const heading = el.querySelector(".services-heading");
        const cards = gsap.utils.toArray<HTMLElement>(".service-card", el);
        const startY = [70, 155, 240, 325];
        cards.forEach((c, i) => {
          gsap.set(c, {
            x: 0,
            rotation: 0,
            y: startY[i],
            scale: 0.92,
            opacity: 0,
            force3D: true,
          });
        });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcase,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(heading, { y: 80, duration: 0.48, ease: "power2.out", force3D: true }, 0)
          .to(
            cards,
            {
              y: -165,
              scale: 1.02,
              opacity: 1,
              duration: 0.42,
              stagger: 0.08,
              ease: "power2.out",
              force3D: true,
            },
            0,
          )
          .to(
            cards,
            {
              y: (i: number) => -520 - 36 * i,
              scale: 0.98,
              opacity: 0,
              duration: 0.36,
              ease: "power2.inOut",
              force3D: true,
            },
            0.64,
          );
        return () => {
          tl.kill();
        };
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const el = root.current;
        if (!el) return;
        const tweens = gsap.utils.toArray<HTMLElement>(".service-card", el).map((c, i) =>
          gsap.fromTo(
            c,
            { y: 36, scale: 0.94, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.65,
              delay: (i % 2) * 0.08,
              ease: "power3.out",
              force3D: true,
              scrollTrigger: { trigger: c, start: "top 90%", toggleActions: "play none none reverse" },
            },
          ),
        );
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

  const close = useCallback(() => {
    const ov = overlay.current;
    if (!ov || openIndex === null) {
      setOpenIndex(null);
      return;
    }
    const card = root.current?.querySelector(`[data-service-index="${openIndex}"]`);
    const clip = card ? clipFor(card) : fromClip;
    const content = slide.current;
    const tl = gsap.timeline({
      onComplete: () => {
        setOpenIndex(null);
        lenis?.start();
      },
    });
    if (content) {
      tl.to(content, { y: -14, opacity: 0, duration: 0.22, ease: "power2.in" }, 0);
    }
    tl.to(ov, { clipPath: clip, opacity: 0, duration: 0.45, ease: "power3.inOut" }, 0.08);
  }, [openIndex, fromClip, lenis]);

  // open animation
  const isOpen = openIndex !== null;
  useEffect(() => {
    if (!isOpen) return;
    lenis?.stop();
    const ov = overlay.current;
    if (ov) {
      gsap.fromTo(
        ov,
        { clipPath: fromClip, opacity: 0 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.55, ease: "power3.inOut" },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, lenis]);

  // wheel / touch / keyboard navigation between services
  useEffect(() => {
    if (openIndex === null) return;
    const step = (dir: number) => {
      if (locked.current) return;
      locked.current = true;
      wheelAcc.current = 0;
      if (dir > 0) {
        if (openIndex >= SERVICES.length - 1) close();
        else setOpenIndex((i) => (i !== null && i < SERVICES.length - 1 ? i + 1 : i));
      } else if (openIndex <= 0) close();
      else setOpenIndex((i) => (i !== null && i > 0 ? i - 1 : i));
      window.setTimeout(() => {
        locked.current = false;
      }, 650);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (locked.current) return;
      wheelAcc.current += e.deltaY;
      if (Math.abs(wheelAcc.current) >= 40) step(wheelAcc.current > 0 ? 1 : -1);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchY.current === null) return;
      const end = e.changedTouches[0]?.clientY ?? touchY.current;
      const delta = touchY.current - end;
      touchY.current = null;
      if (Math.abs(delta) >= 36) step(delta > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex, close]);

  // content reveal per slide
  useEffect(() => {
    if (openIndex === null) return;
    const el = slide.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const title = el.querySelector(".expanded-title");
      const rule = el.querySelector(".expanded-rule");
      const intro = el.querySelector(".expanded-intro");
      const details = el.querySelectorAll(".expanded-details");
      const caps = el.querySelector(".expanded-capabilities");
      const visual = el.querySelector(".expanded-visual-wrap");
      gsap.set(el, { y: 0, opacity: 1 });
      gsap.set(title, { y: 30, opacity: 0 });
      gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });
      gsap.set([intro, ...details], { y: 18, opacity: 0 });
      gsap.set(caps, { y: 16, opacity: 0 });
      gsap.set(visual, { y: 20, scale: 0.94, opacity: 0 });
      gsap
        .timeline({ delay: 0.16 })
        .to(title, { y: 0, opacity: 1, duration: 0.48, ease: "power3.out" })
        .to(rule, { scaleX: 1, duration: 0.45, ease: "power2.out" }, 0.08)
        .to(intro, { y: 0, opacity: 1, duration: 0.42, ease: "power2.out" }, 0.12)
        .to(details, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power2.out" }, 0.18)
        .to(caps, { y: 0, opacity: 1, duration: 0.42, ease: "power2.out" }, 0.22)
        .to(visual, { y: 0, scale: 1, opacity: 1, duration: 0.48, ease: "power2.out" }, 0.26);
    }, el);
    return () => ctx.revert();
  }, [openIndex]);

  useEffect(() => () => lenis?.start(), [lenis]);

  const active = openIndex !== null ? SERVICES[openIndex] : null;

  return (
    <section id="services" ref={root} className="services-section" aria-label="Services">
      <div className="services-container">
        <div className="services-top-row">
          <div className="services-top-left">
            <p className="services-intro-quote">{`Recognition matters, but the work comes first.`}</p>
          </div>
          <div className="services-top-right">
            <hr className="services-top-rule" />
            <div className="services-support-grid">
              <div className="services-support-block">
                <h3 className="services-support-label">
                  <span className="services-bullet" aria-hidden="true" />
                  WHAT I BUILD
                </h3>
                <p className="services-support-copy">
                  I design and engineer modern web applications, full-stack systems, and refined
                  digital interfaces built for speed and clarity.
                </p>
              </div>
              <div className="services-support-block">
                <h3 className="services-support-label">
                  <span className="services-bullet" aria-hidden="true" />
                  HOW I WORK
                </h3>
                <p className="services-support-copy">
                  Every build combines clean architecture, responsive craft, and security-first
                  thinking — turning complex ideas into reliable products.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="services-showcase">
          <h2 className="services-heading">SERVICES</h2>
          <div className="services-cards-grid">
            {SERVICES.map((service, i) => (
              <article
                key={service.id}
                data-service-index={i}
                className={`service-card service-card--step-${i + 1}${hovered === service.id ? " is-active" : ""}`}
                onMouseEnter={() => setHovered(service.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <button
                  type="button"
                  className="service-card-btn"
                  aria-label={`Open ${service.title} details`}
                  onClick={(e) => {
                    setFromClip(clipFor(e.currentTarget.closest(".service-card")));
                    setOpenIndex(i);
                  }}
                >
                  <div className="service-card-top">
                    <h3 className="service-card-title">{service.title}</h3>
                    <span className="service-card-num">
                      ( {String(i + 1).padStart(2, "0")} — 04 )
                    </span>
                  </div>
                  <div className="service-card-middle">
                    <p className="service-card-desc">{service.summary}</p>
                  </div>
                  <div className="service-card-bottom">
                    <span className="service-card-more">
                      <span className="service-card-more-text">Read more</span>
                      <span className="service-card-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </span>
                    <div className="service-card-visual">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={service.image}
                        alt={service.imageAlt}
                        className="service-visual-img"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>

      {active && openIndex !== null && (
        <div
          ref={overlay}
          className="service-expanded-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
        >
          <div className="service-expanded-chrome">
            <div className="service-roman-tabs" role="tablist">
              {SERVICES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === openIndex}
                  className={`service-roman-tab${i === openIndex ? " is-selected" : ""}`}
                  onClick={() => setOpenIndex(i)}
                >
                  [ {s.roman} ]
                </button>
              ))}
            </div>
            <button
              type="button"
              className="service-expanded-close"
              onClick={close}
              aria-label="Close service details"
            >
              Close ×
            </button>
          </div>
          <div className="service-expanded-stage">
            <div ref={slide} className="service-expanded-slide">
              <div className="expanded-left">
                <h3 className="expanded-title">{expandedTitle(active.title)}</h3>
              </div>
              <div className="expanded-right">
                <hr className="expanded-rule" />
                <div className="expanded-columns">
                  <div className="expanded-col-main">
                    <span className="expanded-label">
                      <span className="expanded-dot" />
                      OVERVIEW
                    </span>
                    <p className="expanded-intro">{active.summary}</p>
                    <p className="expanded-details">{active.intro}</p>
                    <p className="expanded-details">{active.details}</p>
                    <div className="expanded-visual-wrap">
                      <span className="expanded-preview-label">{active.label}</span>
                      <div className="expanded-visual-box">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={active.image}
                          alt={active.imageAlt}
                          className="service-visual-img"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="expanded-col-caps expanded-capabilities">
                    <span className="expanded-label">
                      <span className="expanded-dot" />
                      CAPABILITIES
                    </span>
                    <ul className="expanded-cap-list">
                      {active.capabilities.map((c) => (
                        <li key={c} className="expanded-cap-item">
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
