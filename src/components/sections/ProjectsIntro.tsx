"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { WordmarkSvg } from "@/components/ui/Wordmark";

const LETTERS = ["W", "O", "R", "K"];

/** Pinned "WORK" capsule that scales up and swallows the screen (ported timeline). */
export function ProjectsIntro() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.config({ ignoreMobileResize: true });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = section.current;
        const st = stage.current;
        if (!root || !st) return;
        const wrap = st.querySelector(".work-capsule-wrap");
        const capsule = st.querySelector(".work-capsule");
        const letterBox = st.querySelector(".work-capsule-letters");
        const letters = gsap.utils.toArray<HTMLElement>(".work-capsule-letter", st);
        const label = st.querySelector(".projects-intro-bottom");

        gsap.set(wrap, { y: 24, opacity: 0, force3D: true });
        gsap.set(letters, { y: 14, opacity: 0, force3D: true });
        gsap.set(label, { y: 12, opacity: 0, force3D: true });

        const intro = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });
        intro
          .to(wrap, { y: 0, opacity: 1, duration: 0.65, ease: "power3.out", force3D: true }, 0)
          .to(
            letters,
            { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power2.out", force3D: true },
            0.1,
          )
          .to(label, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", force3D: true }, 0.12);

        const mobile = window.innerWidth < 768;
        const fill = st.querySelector(".work-portal-fill");
        const pin = gsap.timeline({
          scrollTrigger: {
            trigger: st,
            start: "top top",
            end: mobile ? "+=68%" : "+=110%",
            pin: true,
            scrub: mobile ? 0.18 : 0.45,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        pin
          .to(letterBox, { opacity: 0, duration: 0.06, ease: "power2.out", force3D: true }, 0)
          .to(
            capsule,
            {
              scale: mobile ? 11 : 18,
              duration: mobile ? 0.56 : 0.95,
              ease: "power2.inOut",
              force3D: true,
            },
            0,
          );
        if (fill && mobile) {
          pin.to(fill, { opacity: 1, duration: 0.22, ease: "power1.inOut" }, 0.18);
        }
        return () => {
          intro.kill();
          pin.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section id="projects" ref={section} className="projects-section" aria-label="Selected Work">
      <div ref={stage} className="projects-stage">
        <div className="projects-echo-stage" aria-hidden="true">
          <div className="projects-echo-inner">
            <WordmarkSvg className="projects-echo-continue" />
          </div>
        </div>
        <div className="work-portal-fill" aria-hidden="true" />
        <div className="projects-intro">
          <p className="projects-editorial-label projects-intro-bottom">
            A COLLECTION OF DIGITAL EXPERIENCES
          </p>
        </div>
        <div className="work-capsule-wrap" aria-hidden="true">
          <div className="work-capsule">
            <div className="work-capsule-letters">
              {LETTERS.map((l) => (
                <span key={l} className="work-capsule-letter">
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
