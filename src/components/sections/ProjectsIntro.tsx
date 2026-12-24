"use client";

import { useLenis } from "lenis/react";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { LandingBurst, bindLandingBurst } from "./LandingBurst";
import "./WorkTransition.css";

export function ProjectsIntro() {
  const lenis = useLenis();
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const root = section.current!;
    const scene = root.querySelector<HTMLElement>(".work-scene")!;
    const video = root.querySelector("video")!;
    const hero = document.getElementById("top")!;
    if (!hero) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = hero.querySelector<HTMLElement>(".editor-stage")!;
      let progress = 0;
      let raf = 0;
      let active = false;
      let hasFrame = video.readyState >= 2;
      let startScale = 1, startX = 0, startY = 0;
      function measure() {
        const rect = stage.getBoundingClientRect();
        const page = hero.getBoundingClientRect();
        const width = scene.clientWidth, height = scene.clientHeight;
        // Match the desk and eye line before opening the 16:9 shot to cover.
        startScale = rect.width / Math.max(width, height * 16 / 9) * .96;
        startX = rect.left + rect.width * .51 - width / 2;
        startY = rect.top - page.top + rect.height * .53 - height / 2 - scene.offsetTop;
      }
      function align(t: number, scroll: number) {
        const opening = Math.min(1, Math.max(0, t / 1.18));
        const remaining = 1 - opening * opening * (3 - 2 * opening);
        const entering = playing || scroll > 0;
        if (active !== entering) {
          active = entering;
          hero.classList.toggle("work-entering", active);
          hero.dispatchEvent(new CustomEvent("work-motion", { detail: active }));
        }
        // A pending seek temporarily lowers readyState. Keep the last frame on screen.
        hasFrame ||= video.readyState >= 2;
        if (entering && !playing && progress <= .095) {
          hero.dispatchEvent(new CustomEvent("work-turn", { detail: Math.min(1, progress / .075) }));
        }
        const ready = entering && hasFrame && (playing || progress >= .075);
        hero.style.translate = entering && remaining > 0 ? "0 " + scroll + "px" : "";
        hero.classList.toggle("work-replaced", ready);
        root.style.opacity = ready ? "1" : "0";
        if (remaining === 0) {
          video.style.transform = "";
          video.style.maskImage = "";
        } else {
          const scale = 1 + (startScale - 1) * remaining;
          video.style.transform = "translate3d(" + startX * remaining + "px," + startY * remaining + "px,0) scale(" + scale + ")";
          const edge = 1 - remaining;
          video.style.maskImage = "linear-gradient(to right,rgba(0,0,0," + edge + "),black 36%,black 75%,rgba(0,0,0," + edge + ")),linear-gradient(rgba(0,0,0," + edge + "),black 9%,black 91%,rgba(0,0,0," + edge + "))";
        }
      }
      function followPlayback() {
        if (!playing) return;
        align(video.currentTime, 0);
        raf = requestAnimationFrame(followPlayback);
      }
      measure();
      let playing = false;
      // Coalesce fast wheel/touch updates while the decoder finishes a seek.
      function seek() {
        if (playing || !Number.isFinite(video.duration)) return;
        const target = Math.round(Math.max(0, (progress - .075) / .925) * (video.duration * 24 - 1)) / 24;
        if (!video.seeking && Math.abs(video.currentTime - target) > .02) {
          video.currentTime = target;
        }
      }
      function update(trigger: ScrollTrigger) {
        if (playing) return;
        progress = trigger.progress;
        const offset = Math.min(0, trigger.scroll() - trigger.end);
        scene.style.transform = `translate3d(0,${offset}px,0)`;
        align(video.currentTime, progress * hero.offsetHeight);
        seek();
      }
      video.addEventListener("loadedmetadata", seek);
      video.addEventListener("seeked", seek);
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: () => "top " + hero.offsetHeight + "px",
        end: () => "+=" + hero.offsetHeight,
        onRefresh: self => { measure(); update(self); },
        onUpdate: update,
      });
      update(trigger);
      const decoded = () => update(trigger);
      video.addEventListener("loadeddata", decoded);
      video.addEventListener("seeked", decoded);
      // Match the capsule in the last frame, then expand it into the project backdrop.
      const board = scene.querySelector<HTMLElement>(".work-board")!;
      const runner = scene.querySelector<HTMLVideoElement>(".work-run")!;
      const removeBurst = bindLandingBurst(scene, runner);
      const motion = { progress: 0 };
      function seekRun() {
        if (runner.seeking || !Number.isFinite(runner.duration)) return;
        const frame = Math.round(motion.progress * (runner.duration * 24 - 1));
        if (Math.abs(runner.currentTime - frame / 24) > .02) runner.currentTime = frame / 24;
      }
      runner.addEventListener("loadedmetadata", seekRun);
      runner.addEventListener("seeked", seekRun);

      // Grow the window onto the running shot with the sign, keeping the footage
      // at its native proportions instead of stretching it with the capsule.
      function revealRun() {
        const scale = Number(gsap.getProperty(board, "scale"));
        const unit = Math.max(scene.clientWidth / 480, scene.clientHeight / 270);
        const radius = 33 * unit * scale;
        const halfHeight = 69 * unit * scale;
        const x = scene.clientWidth / 2 - 10 * unit;
        const y = scene.clientHeight / 2 + 39 * unit;
        runner.style.clipPath = `inset(${y - halfHeight}px ${scene.clientWidth - x - radius}px ${scene.clientHeight - y - halfHeight}px ${x - radius}px round ${radius}px)`;
      }
      const zoom = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + (root.offsetHeight - scene.parentElement!.offsetHeight),
          scrub: matchMedia("(max-width: 767px)").matches ? .18 : .45,
          invalidateOnRefresh: true,
        },
      });
      zoom
        .to(board, { opacity: 1, duration: .1, ease: "power2.out" }, 0)
        .to(board, {
          scale: () => window.innerWidth < 768 ? 11 : 18,
          backgroundColor: "#171a11", duration: .95, ease: "power2.inOut", onUpdate: revealRun,
        }, 0)
        .to(runner, { opacity: 1, duration: .22, ease: "power1.inOut" }, .14)
        .to(motion, { progress: 1, duration: 2.4, ease: "none", onUpdate: seekRun }, .17)
        .to(runner, { opacity: 0, duration: .32, ease: "power1.inOut" }, 2.48);
      // Use native playback on click. Wheel/touch navigation still seeks by scroll position.
      function finish() {
        if (!playing) return;
        playing = false;
        cancelAnimationFrame(raf);
        if (lenis) lenis.scrollTo(root, { immediate: true });
        else root.scrollIntoView({ behavior: "instant" });
        trigger.update();
        update(trigger);
      }
      function play(event: Event) {
        event.preventDefault();
        if (playing) return;
        playing = true;
        video.currentTime = 0;
        followPlayback();
        video.play().catch(finish);
      }
      function interrupt() {
        if (!playing) return;
        playing = false;
        cancelAnimationFrame(raf);
        video.pause();
        update(trigger);
      }
      root.addEventListener("play-work", play);
      video.addEventListener("ended", finish);
      video.addEventListener("error", finish);
      window.addEventListener("scroll", interrupt, { passive: true });
      return () => {
        root.removeEventListener("play-work", play);
        video.removeEventListener("ended", finish);
        video.removeEventListener("error", finish);
        window.removeEventListener("scroll", interrupt);
        video.pause();
        cancelAnimationFrame(raf);
        video.removeEventListener("loadeddata", decoded);
        video.removeEventListener("seeked", decoded);
        hero.classList.remove("work-entering", "work-replaced");
        hero.style.translate = "";
        video.style.transform = "";
        video.style.maskImage = "";
        removeBurst();
        runner.removeEventListener("loadedmetadata", seekRun);
        runner.removeEventListener("seeked", seekRun);
        runner.style.removeProperty("clip-path");
        zoom.scrollTrigger?.kill();
        zoom.kill();
        trigger.kill();
        video.removeEventListener("loadedmetadata", seek);
        video.removeEventListener("seeked", seek);
        scene.style.removeProperty("transform");
        root.style.removeProperty("opacity");
      };
    });
    return () => media.revert();
  }, { scope: section, dependencies: [lenis], revertOnUpdate: true });

  return (
    <section id="projects" ref={section} className="work-transition" aria-label="Selected Work">
      <h2 className="sr-only">Selected Work</h2>
      <div className="work-pin" aria-hidden="true">
        <div className="work-scene">
          <video muted playsInline preload="auto" poster="/work-transition.webp">
            <source src="/work-transition-clean.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
          </video>
          <div className="work-board" />
          <video className="work-run" muted playsInline preload="auto">
            <source src="/work-run.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
          </video>
          <LandingBurst />
        </div>
      </div>
    </section>
  );
}
