"use client";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

function ScrollTriggerSync() {
  useLenis(() => {
    ScrollTrigger.update();
  });
  return null;
}

/**
 * Root Lenis smooth scroll driven by the GSAP ticker (same wiring as the
 * reference), plus the responsive `--echo-scale` that sizes the hero stage.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    let lastWidth = -1;
    const setScale = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w < 768 && Math.abs(w - lastWidth) < 2) return;
      lastWidth = w;
      const scale = w < 768 ? Math.min(0.52, w / 1380) : Math.min(0.85, w / 1440, h / 900);
      document.documentElement.style.setProperty("--echo-scale", scale.toFixed(4));
    };
    const tick = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    setScale();
    window.addEventListener("resize", setScale);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      window.removeEventListener("resize", setScale);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <ReactLenis
      ref={lenisRef}
      root
      autoRaf={false}
      options={{ lerp: 0.1, smoothWheel: true, anchors: true }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}
