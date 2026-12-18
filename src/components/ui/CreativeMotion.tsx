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

const accents = [
  <g key="timeline">
    <rect x="4" y="13" width="112" height="64" rx="10" fill="#171a11" />
    <path d="M13 25H107" strokeDasharray="2 5" />
    <path d="M18 40h39m10 0h34M30 55h48m9 0h13" strokeWidth="9" strokeLinecap="round" opacity=".65" />
    <path className="edit-head" d="M22 22v47m-5-47h10l-5 7z" fill="currentColor" stroke="#fff2bb" />
  </g>,
  <g key="curve">
    <path d="M12 72C22 6 98 84 108 18" strokeWidth="4"/>
    <path d="M21 9L99 81" strokeWidth="1.5"/>
    <circle cx="21" cy="9" r="5"/><circle cx="99" cy="81" r="5"/>
    <rect x="53" y="38" width="14" height="14" fill="#292c1c"/>
  </g>,
  <g key="sound">
    {[16,32,54,26,70,42,62,28,48,22,12].map((height,i) =>
      <path key={i} className="sound-level" style={{animationDelay: -i*.37+"s"}} d={"M"+(10+i*10)+" "+(45-height/2)+"v"+height} strokeWidth="5" strokeLinecap="round"/>
    )}
  </g>,
  <g key="play">
    <path d="M35 12Q27 8 27 19V72Q27 83 37 78L92 50Q100 45 92 40Z" fill="url(#hero-metal)" strokeWidth="2"/>
  </g>,
  <path key="pointer" d="M28 8L91 47L62 51L78 76L65 83L49 57L30 76Z" fill="url(#hero-metal)" />,
  <path key="hash" d="M49 13L34 77M84 13L69 77M24 34H99M19 57H94" strokeWidth="9" strokeLinecap="round"/>,
  <g key="focus"><path d="M20 33V14H40M80 14H100V33M100 57V76H80M40 76H20V57"/><circle cx="60" cy="45" r="15" fill="currentColor" className="record-dot"/></g>,
];

export function HeroAtmosphere() {
  return (
    <div className="hero-atmosphere" aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          <linearGradient id="hero-metal" x2=".8" y2="1">
            <stop stopColor="#fff3bd"/><stop offset=".48" stopColor="#c4b99a"/><stop offset="1" stopColor="#806636"/>
          </linearGradient>
        </defs>
      </svg>
      {accents.map((art,i) => (
        <svg key={art.key} className={"hero-prop prop-"+i} viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" style={{animationDelay: -i*1.7+"s"}}>
          {art}
        </svg>
      ))}
      {Array.from({length: 46}, (_,i) => (
        <i key={i} style={{
          left: (i*37.31+3)%99+"%", top: (i*61.83+12)%98+"%",
          animationDuration: 5+i%7+"s", animationDelay: -i*2.13+"s",
        }} />
      ))}
    </div>
  );
}
