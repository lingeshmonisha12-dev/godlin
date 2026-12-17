"use client";

import { useEffect, useRef, useState } from "react";

const CARD_W = 542;
const CARD_H = 535.4;
const ANGLE = (5 * Math.PI) / 180;
const COS = Math.cos(ANGLE);
const SIN = Math.sin(ANGLE);
const BOUND = CARD_W * COS + CARD_H * SIN;

type Particle = {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

/**
 * Interactive halftone portrait: the image is sampled every 3px into square
 * particles that spring back to their origin and scatter away from the pointer.
 * Physics constants are taken from the reference build.
 */
export function PortraitParticles({ src, alt }: { src: string; alt: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(CARD_W * dpr);
    canvas.height = Math.round(CARD_H * dpr);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let particles: Particle[] = [];
    let raf: number | null = null;
    let running = false;
    let disposed = false;
    const pointer = { active: false, x: -9999, y: -9999, vx: 0, vy: 0 };

    const frame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, CARD_W, CARD_H);
      let moving = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduced) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 17424 && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const f = 1 - d / 132;
              const f2 = f * f;
              const nx = dx / d;
              const ny = dy / d;
              p.vx += nx * f2 * 9.5 - ny * f2 * 2.2 + pointer.vx * f2 * 0.38;
              p.vy += ny * f2 * 9.5 + nx * f2 * 2.2 + pointer.vy * f2 * 0.38;
            }
          }
          p.vx += (p.ox - p.x) * 0.055;
          p.vy += (p.oy - p.y) * 0.055;
          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
          if (
            Math.abs(p.vx) > 0.015 ||
            Math.abs(p.vy) > 0.015 ||
            Math.abs(p.ox - p.x) > 0.05 ||
            Math.abs(p.oy - p.y) > 0.05
          ) {
            moving = true;
          } else {
            p.x = p.ox;
            p.y = p.oy;
            p.vx = 0;
            p.vy = 0;
          }
        }
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 1.3, p.y - 1.3, 2.6, 2.6);
      }
      pointer.vx *= 0.75;
      pointer.vy *= 0.75;
      if (moving || pointer.active) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
        raf = null;
      }
    };

    const kick = () => {
      if (running || disposed || particles.length === 0) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const img = new Image();
    img.fetchPriority = "high";
    img.decoding = "async";
    img.src = src;
    img.onload = () => {
      if (disposed) return;
      const off = document.createElement("canvas");
      off.width = Math.round(CARD_W);
      off.height = Math.round(CARD_H);
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(img, 94.08, 64.54, 353.14, 471.18);
      const { data, width, height } = octx.getImageData(0, 0, off.width, off.height);
      const list: Particle[] = [];
      for (let y = Math.floor(64.54); y < Math.ceil(535.72); y += 3) {
        for (let x = Math.floor(94.08); x < Math.ceil(94.08 + 353.14); x += 3) {
          if (x < 0 || y < 0 || x >= width || y >= height) continue;
          const i = (y * width + x) * 4;
          const a = data[i + 3];
          if (a < 28) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          list.push({
            ox: x,
            oy: y,
            x,
            y,
            vx: 0,
            vy: 0,
            color:
              a >= 250
                ? `rgb(${r},${g},${b})`
                : `rgba(${r},${g},${b},${(a / 255).toFixed(2)})`,
          });
        }
      }
      particles = list;
      frame();
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scale = rect.width / BOUND;
      const lx = (e.clientX - (rect.left + rect.width * 0.5)) / scale;
      const ly = (e.clientY - (rect.top + rect.height * 0.5)) / scale;
      const px = lx * COS - ly * SIN + 271;
      const py = lx * SIN + ly * COS + 267.7;
      if (pointer.active) {
        pointer.vx = Math.max(-24, Math.min(24, px - pointer.x));
        pointer.vy = Math.max(-24, Math.min(24, py - pointer.y));
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }
      pointer.x = px;
      pointer.y = py;
      pointer.active = true;
      kick();
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
      kick();
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [src, isMobile]);

  if (isMobile) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className="portrait-static-img"
        loading="eager"
        decoding="async"
      />
    );
  }

  return <canvas ref={canvasRef} role="img" aria-label={alt} className="portrait-canvas" />;
}
