"use client";

import { useEffect, useRef } from "react";
import "./ShowreelCover.css";

export function CardGreeting() {
  const button = useRef<HTMLButtonElement>(null);
  const arm = useRef<SVGGElement>(null);

  function wave() {
    const hand = arm.current;
    if (!hand || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hand.getAnimations().forEach(animation => animation.cancel());
    hand.animate(
      [0, -14, 16, -12, 14, -8, 5, 0].map(angle => ({
        transform: `rotate(${angle}deg)`, easing: "ease-in-out",
      })),
      { duration: 1900 },
    );
  }

  useEffect(() => {
    if (!button.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .65) wave();
    }, { threshold: .65 });
    observer.observe(button.current);
    return () => observer.disconnect();
  }, []);

  return (
    <button ref={button} type="button" className="card-greeting" onClick={wave}
      aria-label="Wave hello to Lingesh">
      <svg viewBox="182 46 1276 496" aria-hidden="true">
        <defs>
          <image id="greeting-pose" href="/card-greeting.png" width="1687" height="932" />
          <clipPath id="resting-pose">
            <path d="M266 538 Q225 528 255 454 L278 420 295 396 319 363 331 349 329 306 342 288 Q305 236 343 195 L375 174 414 154 450 153 491 171 515 209 537 249 537 286 552 291 Q579 277 626 285 L640 290 663 293 680 282 735 307 748 342 721 357 755 350 776 351 Q817 338 900 347 L1025 372 1113 395 1188 414 1224 412 1256 418 1300 406 Q1387 353 1388 436 L1370 465 Q1414 458 1406 515 L1396 535 1383 541 1242 534 761 539 546 530 461 516 323 538Z" />
          </clipPath>
          <clipPath id="waving-arm">
            <path d="M592 188L601 179 621 180 606 127 620 119 630 127 633 105 668 108 683 123 699 123 701 215 Q718 232 721 242 Q734 249 743 282 Q761 338 721 353 Q693 365 678 334 L659 264 653 232 595 199Z" />
          </clipPath>
        </defs>
        <use href="#greeting-pose" clipPath="url(#resting-pose)" />
        <g className="greeting-arm" ref={arm}>
          <use href="#greeting-pose" clipPath="url(#waving-arm)" />
        </g>
      </svg>
    </button>
  );
}


const reels = [
  { side: "left", title: "AI Promotion Works", path: "/videos/amc-teashop" },
  { side: "right", title: "Business Psychology", path: "/videos/business-psychology" },
];

// Waistline Medium High title renders for the local demo. Coordinates are in artwork pixels.
export type CoverFrame = { canvas: HTMLCanvasElement; revision: number };

export function ShowreelCover({ open, previews, artwork }: {
  artwork: React.RefObject<CoverFrame | null>;
  open: (index: number) => void;
  previews: React.RefObject<(HTMLVideoElement | null)[]>;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let cancelled = false;
    let observer: IntersectionObserver | undefined;
    let raf = 0;
    const images = ["showreel-art", "waistline-ai", "waistline-video", "waistline-speci", "waistline-alist"].map(name => {
      const img = new Image();
      img.src = "/" + name + ".png";
      return img;
    });
    Promise.all(images.map(img => img.decode())).then(() => {
      if (cancelled) return;
      const [base, ai, video, speci, alist] = images;
      ctx.drawImage(base, 0, 0);
      // Feather the olive backing around the original lettering, clear of the face.
      const backing = document.createElement("canvas");
      backing.width = 780;
      backing.height = 210;
      const layer = backing.getContext("2d");
      if (!layer) return;
      layer.translate(-530, -300);
      const mask = new Path2D("M567 346H761L815 365V458H566Z M1046 346H1286V451H1097V460H1076V445H1046Z");
      layer.fillStyle = "#222214";
      layer.shadowColor = "#222214";
      layer.shadowBlur = 22;
      layer.fill(mask);
      layer.shadowBlur = 0;
      layer.fill(mask);
      layer.globalCompositeOperation = "source-in";
      const shade = layer.createLinearGradient(0, 320, 0, 475);
      shade.addColorStop(0, "#272718");
      shade.addColorStop(.6, "#202012");
      shade.addColorStop(1, "#191a0f");
      layer.fillStyle = shade;
      layer.fillRect(530, 300, 780, 210);

      // Keep both title rows centered around the portrait in artwork coordinates.
      const background = new Path2D();
      background.rect(540, 190, 760, 360);
      background.addPath(new Path2D(
        "M766 210 L786 255 L817 304 L817 311 L791 317 L802 347 L820 363 " +
        "Q834 419 869 451 L894 455 L866 493 L878 513 L871 550 H1160 " +
        "L1141 515 Q1116 476 1050 435 L1036 400 L1017 392 L1020 380 " +
        "Q1043 365 1035 322 L1038 275 L1047 210Z"
      ));
      const frame = { canvas, revision: 0 };
      const ease = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
      function paint(elapsed: number) {
        if (!ctx) return;
        const zoom = 1 + 0.035 * (1 - ease(elapsed / 850));
        const first = ease((elapsed - 90) / 530);
        const second = ease((elapsed - 200) / 530);
        // Only redraw the center so the reel frames and footer stay anchored.
        ctx.save();
        ctx.beginPath();
        ctx.rect(556, 116, 726, 585);
        ctx.clip();
        ctx.translate(915, 390);
        ctx.scale(zoom, zoom);
        ctx.translate(-915, -390);
        ctx.drawImage(base, 0, 0);
        ctx.drawImage(backing, 530, 300);
        ctx.clip(background, "evenodd");
        ctx.shadowColor = "#090a05";
        ctx.shadowBlur = 8;
        ctx.globalAlpha = first;
        const top = 209 + 26 * (1 - first);
        ctx.drawImage(ai, 671, top, 112, 152);
        ctx.drawImage(video, 1032, top, 244, 152);
        ctx.globalAlpha = second;
        const bottom = 375 + 26 * (1 - second);
        ctx.drawImage(speci, 573, bottom, 268, 133);
        ctx.drawImage(alist, 1042, bottom, 236, 133);
        ctx.restore();
        frame.revision++;
      }
      const fade = ctx.createLinearGradient(0, 752, 0, 769);
      fade.addColorStop(0, "#10100900");
      fade.addColorStop(1, "#101009");
      ctx.fillStyle = fade;
      ctx.fillRect(560, 752, 710, 115);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      paint(still ? 850 : 0);
      artwork.current = frame;
      if (!still) {
        let active = false;
        observer = new IntersectionObserver(([entry]) => {
          if (cancelled) return;
          if (!entry.isIntersecting) {
            cancelAnimationFrame(raf);
            active = false;
            paint(0);
          } else if (!active && entry.intersectionRatio >= 0.18) {
            active = true;
            const start = performance.now();
            const tick = (now: number) => {
              paint(now - start);
              if (now - start < 850) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
          }
        }, { threshold: [0, 0.18] });
        observer.observe(canvas.parentElement!);
      }
      canvas.hidden = false;
    }).catch(() => { /* Keep the SVG fallback if an asset fails to load. */ });
    return () => {
      cancelled = true;
      observer?.disconnect();
      cancelAnimationFrame(raf);
      artwork.current = null;
    };
  }, [artwork]);
  return (
    <>
    <button type="button" className="showreel-art" aria-label="Open AI Video Specialist gallery" onClick={() => open(0)}>
      <canvas ref={surface} width={1759} height={894} hidden aria-hidden="true" />
      <svg viewBox="226 108 1378 750" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="showreel-footer" x2="0" y2="1">
            <stop stopColor="#101009" stopOpacity="0" />
            <stop offset=".15" stopColor="#101009" />
          </linearGradient>
        </defs>
        <image href="/showreel-art.png" width="1759" height="894" />
        <rect x="560" y="752" width="710" height="115" fill="url(#showreel-footer)" />
      </svg>
    </button>
 
    {reels.map(({ side, path, title }, index) => (
      <button key={side} type="button" className={"ai-reel ai-reel-" + side}
        aria-label={"Play " + title}
        onClick={() => open(index)}>
        <video ref={(el) => { previews.current[index] = el; }}
          src={path + "-preview.mp4"} muted loop playsInline preload="metadata" aria-hidden="true" />
      </button>
    ))}
    </>
  );
}
