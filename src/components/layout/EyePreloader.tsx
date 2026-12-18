"use client";

import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SITE } from "@/data/site";

/**
 * Two-eye curtain preloader. The pupil/eyelid timeline is a direct port of the
 * reference (durations, eases and offsets unchanged).
 */
export function EyePreloader() {
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pupilL = useRef<SVGGElement>(null);
  const pupilR = useRef<SVGGElement>(null);
  const lidTopL = useRef<SVGRectElement>(null);
  const lidTopR = useRef<SVGRectElement>(null);
  const lidBotL = useRef<SVGRectElement>(null);
  const lidBotR = useRef<SVGRectElement>(null);
  const lashL = useRef<SVGGElement>(null);
  const lashR = useRef<SVGGElement>(null);
  const lenis = useLenis();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) {
      document.documentElement.style.overflow = "";
      lenis?.start();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [done, lenis]);

  useGSAP(
    () => {
      if (done) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDone(true);
        return;
      }
      const pupils = [pupilL.current, pupilR.current];
      const lidsTop = [lidTopL.current, lidTopR.current];
      const lidsBot = [lidBotL.current, lidBotR.current];
      const lashes = [lashL.current, lashR.current];

      gsap.set(pupils, { x: -24, y: 2, force3D: true });
      gsap.set(lidsTop, { y: -38, force3D: true });
      gsap.set(lidsBot, { y: 38, force3D: true });
      gsap.set(lashes, { opacity: 0 });

      const tl = gsap.timeline({ delay: 0.22, onComplete: () => setDone(true) });
      tl.to(pupils, { x: 0, y: -14, duration: 0.45, ease: "sine.inOut" })
        .to(lidsTop, { y: -11, duration: 0.24, ease: "sine.inOut" }, "+=0.08")
        .to(lidsBot, { y: 12, duration: 0.24, ease: "sine.inOut" }, "<")
        .to(lashes, { opacity: 1, duration: 0.18 }, "<")
        .to(pupils, { x: 22, y: 1, duration: 0.38, ease: "sine.inOut" }, "<")
        .to(lidsTop, { y: -40, duration: 0.24, ease: "sine.inOut" }, "+=0.14")
        .to(lidsBot, { y: 40, duration: 0.24, ease: "sine.inOut" }, "<")
        .to(lashes, { opacity: 0, duration: 0.16 }, "<")
        .to(pupils, { x: -26, y: 2, duration: 0.48, ease: "power2.inOut" }, "<")
        .to(pupils, { x: -6, y: -15, duration: 0.36, ease: "sine.inOut" }, "+=0.08")
        .to(lidsTop, { y: -12, duration: 0.22, ease: "sine.inOut" }, "+=0.06")
        .to(lidsBot, { y: 12, duration: 0.22, ease: "sine.inOut" }, "<")
        .to(lashes, { opacity: 1, duration: 0.14 }, "<")
        .to(pupils, { x: 23, y: 1, duration: 0.36, ease: "sine.inOut" }, "<")
        .to(lidsTop, { y: -44, duration: 0.24, ease: "power2.out" }, "+=0.14")
        .to(lidsBot, { y: 44, duration: 0.24, ease: "power2.out" }, "<")
        .to(lashes, { opacity: 0, duration: 0.16 }, "<")
        .to(pupils, { x: 0, y: 0, duration: 0.38, ease: "power2.inOut" }, "<")
        .to(lidsTop, { y: 18, duration: 0.16, ease: "power3.in" }, "+=0.34")
        .to(lidsBot, { y: -18, duration: 0.16, ease: "power3.in" }, "<")
        .to(
          top.current,
          { yPercent: -100, duration: 0.88, ease: "power4.inOut", force3D: true },
          "+=0.06",
        )
        .to(
          bottom.current,
          { yPercent: 100, duration: 0.88, ease: "power4.inOut", force3D: true },
          "<",
        )
        .to(stage.current, { scaleY: 0, opacity: 0, duration: 0.24, ease: "power2.in" }, "<");
      return () => {
        tl.kill();
      };
    },
    { scope: root, dependencies: [done] },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      className="eye-preloader"
      aria-label={SITE.preloaderLabel}
      role="status"
    >
      <div ref={top} className="eye-curtain eye-curtain-top" aria-hidden="true" />
      <div ref={bottom} className="eye-curtain eye-curtain-bottom" aria-hidden="true" />
      <div ref={stage} className="eye-preloader-stage" aria-hidden="true">
        <svg
          className="eye-preloader-svg"
          viewBox="0 0 720 190"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <clipPath id="left-eye-clip">
              <path d="M58 98 C82 52, 146 44, 198 68 C218 78, 228 96, 224 106 C204 126, 152 134, 96 124 C74 120, 62 110, 58 98 Z" />
            </clipPath>
            <clipPath id="right-eye-clip">
              <path d="M496 106 C492 96, 502 78, 522 68 C574 44, 638 52, 662 98 C658 110, 646 120, 624 124 C568 134, 516 126, 496 106 Z" />
            </clipPath>
          </defs>
          <g className="eye-group">
            <g clipPath="url(#left-eye-clip)">
              <rect x="40" y="30" width="205" height="125" fill="#fff4d6" />
              <g ref={pupilL}>
                <circle cx="142" cy="92" r="32" fill="#101109" />
                <circle cx="151" cy="84" r="3.2" fill="#fff4d6" />
                <circle cx="138" cy="88" r="2.2" fill="#fff4d6" />
              </g>
              <rect ref={lidTopL} x="40" y="18" width="205" height="78" fill="#171a11" />
              <rect ref={lidBotL} x="40" y="94" width="205" height="78" fill="#171a11" />
            </g>
            <path d="M54 98 C79 49, 148 41, 201 66 C219 75, 229 94, 225 107" stroke="#fff4d6" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M57 101 C64 117, 79 124, 102 128 C154 137, 203 128, 224 108" stroke="#fff4d6" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M66 119 C96 135, 148 139, 198 128" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />
            <g ref={lashL}>
              <path d="M78 79 L76 89 M94 74 L93 84 M112 71 L111 81 M130 70 L130 80 M148 71 L149 81" stroke="#171a11" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
          <g className="eye-group">
            <g clipPath="url(#right-eye-clip)">
              <rect x="475" y="30" width="205" height="125" fill="#fff4d6" />
              <g ref={pupilR}>
                <circle cx="578" cy="92" r="32" fill="#101109" />
                <circle cx="587" cy="84" r="3.2" fill="#fff4d6" />
                <circle cx="574" cy="88" r="2.2" fill="#fff4d6" />
              </g>
              <rect ref={lidTopR} x="475" y="18" width="205" height="78" fill="#171a11" />
              <rect ref={lidBotR} x="475" y="94" width="205" height="78" fill="#171a11" />
            </g>
            <path d="M495 107 C491 94, 501 75, 519 66 C572 41, 641 49, 666 98" stroke="#fff4d6" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M496 108 C517 128, 566 137, 618 128 C641 124, 656 117, 663 101" stroke="#fff4d6" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M522 128 C572 139, 624 135, 654 119" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />
            <g ref={lashR}>
              <path d="M572 71 L571 81 M590 70 L590 80 M608 71 L609 81 M626 74 L627 84 M642 79 L644 89" stroke="#171a11" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
