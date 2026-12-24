import { gsap } from "@/lib/gsap";

const glyphs = [
  "Ps", "Pr",
  "M3 10h18v11H3z M3 10L2 6l18-4 1 4z M6 5l4 3m2-4 4 3 M10 13l5 2.5-5 2.5z",
  "M3 21l3-12 9-5 5 5-5 9z M3 21l7-7 M9 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M15 4l2-2 5 5-2 2",
  "Ae", "Ai",
  "M2 7h5l2-3h6l2 3h5v13H2z M8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  "M3 4h18v16H3z M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M10 9l4 3-4 3z",
  "M12 2v20a3.33 3.33 0 1 1 0-6.66H8.67a3.34 3.34 0 0 1 0-6.68 3.33 3.33 0 1 1 0-6.66H15.33a3.33 3.33 0 1 1 0 6.66H8.67M12 12a3.34 3.34 0 1 0 6.68 0 3.34 3.34 0 1 0-6.68 0",
  "M3 9V4h18v5M12 4v16m-4 0h8",
  "M3 12h2m2-5v10m3-14v18m4-15v12m4-9v6m3-3h1",
  "M3 8h18v5H3zM3 16h7v4H3zm10 0h8v4h-8zM12 3v19",
];

export function LandingBurst() {
  return (
    <div className="landing-burst" aria-hidden="true">
      {glyphs.map(icon => (
        <span key={icon}>
          {icon.length === 2 ? icon : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
              <path d={icon} />
            </svg>
          )}
        </span>
      ))}
      {Array.from({ length: 42 }, (_, i) => <i key={i} />)}
    </div>
  );
}

// Run on real time so pausing the scroll never leaves fragments suspended.
export function bindLandingBurst(scene: HTMLElement, video: HTMLVideoElement) {
  const pieces = scene.querySelectorAll<HTMLElement>(".landing-burst > *");
  let burst: gsap.core.Timeline | undefined;
  let armed = true;
  function sync() {
    const frame = Math.round(video.currentTime * 24);
    if (frame < 50) {
      armed = true;
      burst?.kill();
      gsap.set(pieces, { opacity: 0 });
      return;
    }
    if (!armed || frame < 54) return;
    armed = false;
    if (frame > 78) return;
    const w = scene.clientWidth, h = scene.clientHeight;
    const y = .23 * Math.max(h, w * 9 / 16);
    burst = gsap.timeline();
    pieces.forEach((piece, i) => {
      const spark = i >= glyphs.length;
      const side = i % 2 ? 1 : -1;
      const lane = Math.floor(i / 2);
      const dx = spark ? .14 + (i * 17 % 37) / 100 : [.31,.43,.39,.45,.34,.23][lane];
      const dy = spark ? (i * 31 % 91) / 100 - .67 : [-.61,-.43,-.25,-.08,.05,.14][lane];
      const duration = spark ? .46 + (i % 6) * .07 : 1.04 + (i % 4) * .07;
      const delay = (i * 7 % 11) * .006;
      const spin = side * (i % 3 === 0 ? 22 : -18);
      burst!.fromTo(piece, {
        xPercent: -50, yPercent: -50, x: side * 6, y, opacity: 1,
        scale: .08, rotation: spark ? 0 : -side * 85,
      }, {
        x: side * w * dx, y: y + h * dy, scale: spark ? 1 : .85 + (i % 3) * .12,
        rotation: spark ? Math.atan2(h * dy, side * w * dx) * 180 / Math.PI : spin,
        duration: duration * .72, ease: "power3.out",
      }, delay)
        .to(piece, { y: "+=" + h * .09, opacity: 0, scale: .35,
          duration: duration * .28, ease: "power2.in" }, delay + duration * .72);
    });
  }
  video.addEventListener("seeked", sync);
  return () => {
    video.removeEventListener("seeked", sync);
    burst?.kill();
    gsap.set(pieces, { clearProps: "all" });
  };
}
