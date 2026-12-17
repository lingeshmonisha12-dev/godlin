"use client";

import { useEffect, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    let cancelled = false;
    let lenis: { raf: (time: number) => void; destroy: () => void } | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    const update = (time: number) => {
      lenis?.raf(time * 1000);
    };

    import("lenis")
      .then(({ default: Lenis }) => {
        if (cancelled) return;
        const instance = new Lenis({
          lerp: 0.1,
          smoothWheel: true,
          anchors: true,
          autoRaf: false,
        });
        lenis = instance;
        instance.on("scroll", ScrollTrigger.update);
        tickerCallback = update;
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);

        if (typeof document !== "undefined" && document.fonts?.ready) {
          document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }
      })
      .catch(() => {
        // Smooth scrolling is a progressive enhancement; native scroll still works.
      });

    return () => {
      cancelled = true;
      if (tickerCallback) gsap.ticker.remove(tickerCallback);
      lenis?.destroy();
      lenis = null;
      tickerCallback = null;
    };
  }, []);

  return <div data-smooth-scroll>{children}</div>;
}
