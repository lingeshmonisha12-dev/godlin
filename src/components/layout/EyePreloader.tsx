"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/data/site";
import { prefersReducedMotion } from "@/lib/motion";

const FALLBACK_MS = 1200;
const MIN_VISIBLE_MS = 600;

export function EyePreloader() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDone(true);
      return;
    }

    let finished = false;
    let minTimer: number | undefined;

    const now = () =>
      typeof performance !== "undefined" ? performance.now() : Date.now();
    const startedAt = now();

    const finish = () => {
      if (finished) return;
      finished = true;
      setDone(true);
    };

    const onLoad = () => {
      const remaining = Math.max(0, MIN_VISIBLE_MS - (now() - startedAt));
      minTimer = window.setTimeout(finish, remaining);
    };

    const fallback = window.setTimeout(finish, FALLBACK_MS);

    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    return () => {
      window.clearTimeout(fallback);
      if (minTimer !== undefined) window.clearTimeout(minTimer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  if (done) return null;

  return (
    <div
      data-testid="eye-preloader"
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-7 bg-paper text-ink"
    >
      <svg
        viewBox="0 0 200 120"
        aria-hidden="true"
        className="w-[min(52vw,210px)]"
      >
        <path
          d="M8 60 C 42 16, 158 16, 192 60 C 158 104, 42 104, 8 60 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
        <g className="animate-eye-blink">
          <circle cx="100" cy="60" r="27" fill="currentColor" />
          <circle cx="111" cy="50" r="7" fill="var(--color-paper)" />
        </g>
        <path
          d="M8 60 C 42 16, 158 16, 192 60"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col items-center gap-2">
        <span className="font-display text-2xl tracking-[0.08em]">
          {SITE.wordmark}
        </span>
        <span role="status" className="label-xs text-ink/60">
          {SITE.preloaderLabel}
        </span>
      </div>
    </div>
  );
}
