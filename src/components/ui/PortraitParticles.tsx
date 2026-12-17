"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const LOGICAL_W = 542;
const LOGICAL_H = 535;
const SAMPLE_STEP = 4;
const REPEL_RADIUS = 64;

type Particle = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  shade: number;
};

export function PortraitParticles({ src, alt }: { src: string; alt: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [particlesOn, setParticlesOn] = useState(false);
  const [ready, setReady] = useState(false);

  // Particles are a desktop, motion-allowed enhancement.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setParticlesOn(false);
      return;
    }
    const desktop =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(min-width: 768px)").matches
        : true;
    setParticlesOn(desktop);
  }, []);

  useEffect(() => {
    if (!particlesOn) {
      setReady(false);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const context = ctx;
    const W = LOGICAL_W;
    const H = LOGICAL_H;
    let cancelled = false;
    let rafId = 0;
    let cleanup: (() => void) | undefined;

    const dpr = Math.min(
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
      2,
    );
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    try {
      context.scale(dpr, dpr);
    } catch {
      // A stubbed or unusual context may not support scaling.
    }

    const img = new window.Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      if (cancelled) return;
      const points: Particle[] = [];
      try {
        const off = document.createElement("canvas");
        off.width = W;
        off.height = H;
        const octx = off.getContext("2d");
        if (!octx) return;
        const iw = img.width || W;
        const ih = img.height || H;
        const cover = Math.max(W / iw, H / ih);
        const dw = iw * cover;
        const dh = ih * cover;
        octx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        const data = octx.getImageData(0, 0, W, H);
        if (!data || !data.data || data.data.length < W * H * 4) return;
        for (let y = 0; y < H; y += SAMPLE_STEP) {
          for (let x = 0; x < W; x += SAMPLE_STEP) {
            const idx = (y * W + x) * 4;
            const lum =
              data.data[idx] * 0.299 +
              data.data[idx + 1] * 0.587 +
              data.data[idx + 2] * 0.114;
            points.push({
              hx: x,
              hy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              r: 0.55 + (1 - lum / 255) * 1.25,
              shade: Math.max(24, Math.min(214, Math.round(lum * 0.92))),
            });
          }
        }
      } catch {
        setParticlesOn(false);
        return;
      }
      if (points.length === 0) return;
      setReady(true);

      const pointer = { x: -9999, y: -9999, active: false };
      const onMove = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointer.x = ((event.clientX - rect.left) / rect.width) * W;
        pointer.y = ((event.clientY - rect.top) / rect.height) * H;
        pointer.active = true;
      };
      const onLeave = () => {
        pointer.active = false;
      };
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", onLeave);
      cleanup = () => {
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerleave", onLeave);
      };

      const render = () => {
        context.fillStyle = "#a9a9a7";
        context.fillRect(0, 0, W, H);
        for (const p of points) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < REPEL_RADIUS * REPEL_RADIUS && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const force = (1 - d / REPEL_RADIUS) * 2.4;
              p.vx += (dx / d) * force;
              p.vy += (dy / d) * force;
            }
          }
          p.vx += (p.hx - p.x) * 0.045;
          p.vy += (p.hy - p.y) * 0.045;
          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
          context.fillStyle = `rgb(${p.shade},${p.shade},${p.shade})`;
          context.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
      };

      const tick = () => {
        if (cancelled) return;
        render();
        if (typeof requestAnimationFrame === "function") {
          rafId = requestAnimationFrame(tick);
        }
      };

      render();
      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(tick);
      }
    };
    img.onerror = () => {
      if (!cancelled) setReady(false);
    };
    img.src = src;

    return () => {
      cancelled = true;
      if (rafId && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
      cleanup?.();
    };
  }, [particlesOn, src]);

  return (
    <div className="relative h-full w-full bg-smoke">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 768px) 38vw, 48vw"
        draggable={false}
        className={`object-cover grayscale contrast-[1.08] transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      />
      {particlesOn ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}
    </div>
  );
}
