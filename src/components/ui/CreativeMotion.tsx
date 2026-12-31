"use client";

import { useEffect, useRef, useState } from "react";
import "./CreativeMotion.css";

const tools = [
  { label: "Editing", art: <><path d="M17 35h66v44H17zM17 35l-3-14 64-12 3 14zM28 18l10 12m7-15 10 12m7-15 10 12"/><path fill="currentColor" d="M43 47v21l18-11z"/></> },
  { label: "Design", art: <><path d="M17 81l12-45 31-14 18 18-14 31zM17 81l24-24M55 18l10-10 27 27-10 10z"/><circle cx="47" cy="51" r="8"/><path d="M18 9v18M9 18h18M81 66v16m-8-8h16"/></> },
  { label: "Content", art: <><rect x="13" y="28" width="74" height="52" rx="10"/><path d="M31 28l6-12h25l6 12M71 40h5"/><circle cx="49" cy="54" r="18"/><path d="M39 54q0-9 10-10"/></> },
  { label: "Social", art: <><path d="M13 30q0-13 13-13h48q13 0 13 13v29q0 13-13 13H48L28 87V72h-2q-13 0-13-13z"/><path fill="currentColor" d="M50 61L34 45C24 32 43 25 50 36 57 25 76 32 66 45z"/></> },
  { label: "Marketing", art: <><path d="M14 39h19l40-20v54L33 55H14zM33 39v16M21 56l7 23h13l-8-23M83 45h9M82 31l7-6M82 59l7 6"/></> },
];


export function PortraitWheel() {
  const wheel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = wheel.current!;
    const coins = root.querySelectorAll<HTMLElement>(".orbit-coin");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    const start = performance.now();
    function draw(now: number) {
      const phase = motion.matches ? 0 : (now - start) * Math.PI / 12000;
      coins.forEach((coin, i) => {
        const a = phase + (i + .55) * 2 * Math.PI / tools.length;
        const depth = Math.sin(a);
        const x = 342 * Math.cos(a);
        const y = 109 * depth;
        const scale = 1 + .31 * depth;
        coin.style.clipPath = depth < 0 ? "url(#portrait-cutout)" : "none";
        const face = coin.firstElementChild as HTMLElement;
        face.style.transform = "translate(" + x + "px," + y + "px) rotate(9deg) scale(" + scale + ") perspective(440px) rotateX(19deg) rotateY(" + (-19 * Math.cos(a)) + "deg)";
      });
      if (visible && !motion.matches) frame = requestAnimationFrame(draw);
    }
    function restart() {
      cancelAnimationFrame(frame);
      draw(performance.now());
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    observer.observe(root);
    motion.addEventListener("change", restart);
    restart();
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", restart);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="portrait-wheel" ref={wheel} aria-hidden="true">
      <svg width="800" height="500" className="orbit-track">
        <defs>
          <clipPath id="portrait-cutout">
            <path clipRule="evenodd" d="M0 0H800V500H0Z M290 130 Q290 66 341 53 Q414 18 480 73 Q508 95 493 173 L470 243 L403 287 L322 245Z" />
          </clipPath>
          <linearGradient id="orbit-gold">
            <stop stopColor="#fff1b3"/><stop offset=".14" stopColor="#a67a36"/>
            <stop offset=".39" stopColor="#ffe3a0"/><stop offset=".66" stopColor="#a47a3a"/>
            <stop offset=".88" stopColor="#fff4bf"/><stop offset="1" stopColor="#b98e49"/>
          </linearGradient>
        </defs>
        {[-1,1].map(side => (
          <g key={side} clipPath={side < 0 ? "url(#portrait-cutout)" : undefined} fill="none">
            {[0,1,2].map(i => <path key={i} d={side < 0 ? "M58 250A342 109 0 0 1 742 250" : "M58 250A342 109 0 0 0 742 250"}
              transform={"translate(0 " + [2,0,-1][i] + ")"} stroke={["#67451d","url(#orbit-gold)","#fff5cc"][i]}
              strokeWidth={(side < 0 ? .65 : 1) * [7,5,1.6][i]} />)}
          </g>
        ))}
      </svg>
      {tools.map(tool => (
        <div className="orbit-coin" key={tool.label}>
          <div>
            <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{tool.art}</svg>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CreativeMotion() {
  const [scene, setScene] = useState(0);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main > section, main > footer"));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setScene(sections.indexOf(entry.target));
      }
    }, { rootMargin: "-48% 0px -48% 0px" });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  if (!scene) return null;
  return (
    <div aria-hidden="true" className="studio-motion compact">
      {[0, 1].map(side => {
        const tool = tools[(scene * 2 + side) % tools.length];
        return (
          <div className="studio-rig" key={scene + "-" + side}>
            <div className="studio-cord">
              <div className="studio-tag">
                <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{tool.art}</svg>
                <span>{tool.label}</span>
              </div>
            </div>
            <i /><i /><i />
          </div>
        );
      })}
    </div>
  );
}
