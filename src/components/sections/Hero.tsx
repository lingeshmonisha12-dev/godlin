"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useLenis } from "lenis/react";
import { SITE } from "@/data/site";
import { SiteNav } from "@/components/layout/SiteNav";
import "./EditorHero.css";

type Cue = "wave" | "left" | "right" | "work";
type Action = "sequence" | "left" | "right";

export function gestureAt(t: number): Cue | null {
  if (t < 1.68) return "wave";
  if (t >= 4.52 && t < 5.36) return "left";
  if (t >= 5.76 && t < 6.86) return "right";
  if (t >= 8.03) return "work";
  return null;
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const play = useRef<(action: Action) => void>(() => {});
  const lenis = useLenis();

  useEffect(() => {
    const root = stage.current!;
    const video = root.querySelector("video")!;
    const work = root.querySelector("a")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 767px), (pointer: coarse)");
    const labels = Array.from(root.querySelectorAll<HTMLElement>("[data-cue]"));
    const introOpen = () => !!document.querySelector(".portfolio-intro");
    let current: Cue | null = null;
    let action: Action | null = null;
    let frame = 0;
    let debounce = 0;
    let request = 0;
    let zone: Action | null = null;

    function show(next: Cue | null) {
      if (next === current) return;
      const switching = labels.some(el => el.dataset.cue !== "work" && Number(gsap.getProperty(el, "opacity")) > .1);
      current = next;
      for (const el of labels) {
        const key = el.dataset.cue;
        const visible = next === key;
        if (key === "work") {
          if (mobile.matches || reduced.matches) continue;
          work.style.pointerEvents = visible ? "auto" : "none";
          gsap.to(work, { opacity: visible ? 1 : 0, duration: .4, overwrite: true });
          continue;
        }
        gsap.killTweensOf(el);
        if (!visible) {
          gsap.to(el, { opacity: 0, duration: .4, ease: "power3.out" });
          continue;
        }
        const side = key === "left" || key === "right";
        gsap.fromTo(el, {
          opacity: 0, x: side ? (key === "left" ? -42 : 42) : 0,
          yPercent: key === "wave" ? 105 : 0,
          filter: side ? "blur(10px)" : "none",
        }, {
          opacity: 1, x: 0, y: 0, yPercent: 0, filter: "blur(0px)",
          delay: switching ? .24 : 0, duration: .54, ease: "power3.out",
        });
      }
    }

    function tick() {
      const t = video.currentTime;
      hero.classList.toggle("is-pointing", t >= 8.03 && t < 9.3);
      show(gestureAt(t));
      if ((action === "left" && t >= 5.08) || (action === "right" && t >= 6.32)) {
        video.pause();
        return;
      }
      if (!video.ended) frame = requestAnimationFrame(tick);
    }

    function fallback() {
      hero.classList.remove("is-pointing");
      action = null;
      cancelAnimationFrame(frame);
      video.style.opacity = "0";
      show(null);
      work.style.pointerEvents = "auto";
      gsap.killTweensOf(work);
      gsap.set(work, { opacity: 1 });
    }

    function start(next: Action) {
      clearTimeout(debounce);
      if (introOpen() || reduced.matches) return;
      if (next === "sequence") zone = "sequence";
      const id = ++request;
      cancelAnimationFrame(frame);
      action = next;
      if (next !== "sequence" || current !== "wave") show(null);
      video.currentTime = next === "left" ? 4.28 : next === "right" ? 5.45 : 0;
      video.play().then(() => {
        if (request !== id) return;
        video.style.opacity = "1";
        tick();
      }).catch(() => { if (request === id) fallback(); });
    }
    play.current = start;

    let resume = false;
    let heldTime = 0;
    function handoff(event: Event) {
      if (introOpen()) return;
      if ((event as CustomEvent<boolean>).detail) {
        leave();
        heldTime = video.currentTime;
        resume = !video.paused && !video.ended;
        cancelAnimationFrame(frame);
        video.pause();
        request++;
      } else {
        video.currentTime = heldTime;
        if (resume) video.play().then(tick).catch(fallback);
      }
    }
    function turn(event: Event) {
      const amount = (event as CustomEvent<number>).detail;
      const end = action === "left" ? 5.36 : action === "right" ? 7.36 : heldTime;
      if (end !== heldTime) video.currentTime = heldTime + (end - heldTime) * amount;
    }
    function move(event: PointerEvent) {
      if (hero.classList.contains("work-entering")) return;
      if (mobile.matches || reduced.matches || event.pointerType !== "mouse") return;
      // Let the opening greeting and both turns finish before responding to hover.
      if (introOpen() || (action === "sequence" && !video.ended && video.currentTime < 8.03)) return;
      const x = event.clientX / window.innerWidth;
      if (work.contains(event.target as Node) || (current === "work" && (!video.ended || (x >= .28 && x <= .66)))) {
        clearTimeout(debounce);
        zone = null;
        return;
      }
      const next = x < .34 ? "left" : x > .66 ? "right" : "sequence";
      if (zone === next) return;
      zone = next;
      clearTimeout(debounce);
      if (action === next && !video.ended) return;
      debounce = window.setTimeout(() => start(next), 160);
    }
    function leave() {
      clearTimeout(debounce);
      zone = null;
    }
    function configure() {
      leave();
      request++;
      cancelAnimationFrame(frame);
      video.pause();
      hero.classList.remove("is-pointing");
      gsap.killTweensOf(labels);
      gsap.set(labels, { clearProps: "all" });
      current = null;
      action = null;
      if (introOpen()) {
        video.currentTime = 0;
        video.style.opacity = "0";
        return;
      }
      if (reduced.matches) fallback();
      else start("sequence");
    }
    const hero = root.closest("section")!;
    hero.addEventListener("work-turn", turn);
    hero.addEventListener("work-motion", handoff);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    video.addEventListener("error", fallback);
    mobile.addEventListener("change", configure);
    reduced.addEventListener("change", configure);
    // A replay mounts a new overlay. Always restart the greeting on removal.
    let waiting = introOpen();
    const observer = new MutationObserver(() => {
      const visible = introOpen();
      if (visible === waiting) return;
      waiting = visible;
      configure();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    configure();
    return () => {
      observer.disconnect();
      request++;
      leave();
      cancelAnimationFrame(frame);
      video.pause();
      gsap.killTweensOf(labels);
      hero.classList.remove("is-pointing");
      hero.removeEventListener("work-turn", turn);
      hero.removeEventListener("work-motion", handoff);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      video.removeEventListener("error", fallback);
      mobile.removeEventListener("change", configure);
      reduced.removeEventListener("change", configure);
    };
  }, []);

  return (
    <section id="top" className="hero-viewport editor-hero">
      <SiteNav />
      <button type="button" className="road-replay" onClick={()=>window.dispatchEvent(new Event("replay-intro"))}>↻ Replay Intro</button>
      <h1 className="sr-only">{SITE.name} — {SITE.role}</h1>
      <div className="editor-layout" ref={stage}>
        <div className="editor-stage">
          <button type="button" className="editor-screen" aria-label="Replay Lingesh’s greeting" onClick={() => play.current("sequence")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/port-poster.webp" width="1280" height="720" alt="Lingesh wearing headphones at his editing desk" fetchPriority="high" />
            <video src="/port-avatar.mp4" muted playsInline preload="metadata" aria-hidden="true" />
          </button>
          {/* The wave holds the same silhouette in the 640 × 360 reference frame.
              Cut it out of the text plane so the original moving pixels stay visible. */}
          <svg width="0" height="0" aria-hidden="true" className="absolute">
            <defs>
              <clipPath id="wave-silhouette" clipPathUnits="objectBoundingBox">
                <path clipRule="evenodd" transform="scale(.0015625 .002777778)"
                  d="M0 -60H640V360H0Z M257 87 Q253 70 264 59 L265 54 277 49 280 42 293 40 Q300 30 318 34 Q333 28 344 37 Q359 35 365 52 Q382 56 376 83 L370 111 Q383 126 362 145 L348 164 H290 L276 141 Q266 132 272 114 L268 101 Z" />
              </clipPath>
            </defs>
          </svg>
          <div className="editor-name" aria-hidden="true">
            <div><span data-cue="wave">LINGESH</span></div>
          </div>
          <span aria-hidden="true" data-cue="left">DESIGNER</span>
          <span aria-hidden="true" data-cue="right">VIDEO <br />EDITOR</span>
        </div>
        <a className="editor-work" data-cue="work" href="#projects" onClick={event => {
          const target = document.getElementById("projects");
          if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          event.stopPropagation(); // Keep the global Lenis anchor handler from restarting this scroll.
          const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (!instant && !target.dispatchEvent(new Event("play-work", { cancelable: true }))) return;
          if (lenis) lenis.scrollTo(target, { immediate: instant });
          else target.scrollIntoView({ behavior: instant ? "instant" : "smooth" });
        }}>
          <span>See My Work</span>
          <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20" fill="none">
            <path d="M9 2v15m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </section>
  );
}
