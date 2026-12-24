"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./AiGallery.css";

type Film = [slug: string, title: string, duration: string];
const amReels: Film[] = [
  ["amc-teashop", "AI Promotion Works", "1:58"],
  ["business-psychology", "Business Psychology", "1:16"],
  ["karan", "Karan AI", "2:37"],
  ["moorthy-gang", "Moorthy & Gang", "0:19"],
  ["small-business-growth", "Small Business Growth", "1:00"],
];
const amLongVideos: Film[] = [
  ["a-little-wish", "A Little Wish. A Big Responsibility.", "2:01"],
];
const studentFilmmaker: Film = ["chapler-student-filmmaker", "Chapler Student Filmmaker Program", "0:43"];
const clients: { name:string; reels:Film[]; longVideos:Film[] }[] = [
  { name:"AM CONNECT", reels:amReels, longVideos:amLongVideos },
  { name:"Codezcorp Academy", reels:[
    ["codez-vibe-coding", "AI Vibe Coding Workshop", "1:07"],
    ["codez-sheru", "Sheru Bhai", "0:58"],
    studentFilmmaker,
  ], longVideos:[] },
  { name:"Chapler Production", reels:[studentFilmmaker], longVideos:[] },
];

function ReelTitle({ title, index }: { title: string; index: number }) {
  const label = useRef<HTMLSpanElement>(null);
  const avatar = useRef<HTMLDivElement>(null);
  const previous = useRef(index);

  useLayoutEffect(() => {
    const text = label.current!;
    const figure = avatar.current!;
    const old = figure.offsetLeft;
    const jumping = previous.current !== index;
    previous.current = index;
    const place = () => {
      const range = document.createRange();
      range.selectNodeContents(text);
      const width = range.getClientRects?.()[0]?.width || text.offsetWidth;
      const center = width * (index % 2 ? .66 : .42);
      figure.style.left = Math.max(0, Math.min(width - figure.offsetWidth, center - figure.offsetWidth / 2)) + "px";
    };
    place();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(text);
    let leap: Animation | undefined;
    let pose: Animation | undefined;
    
    if (jumping && figure.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const dx = old - figure.offsetLeft;
      const start = "translateX(" + dx + "px)";
      const duration = 760;
      leap = figure.animate([
        { transform: start, offset: 0 },
        { transform: start + " translateY(2px)", offset: .16, easing: "cubic-bezier(.33,.7,.67,1)" },
        { transform: "translate(" + dx / 2 + "px,-25px) rotate(" + (dx > 0 ? -6 : 6) + "deg)", offset: .48, easing: "cubic-bezier(.33,0,.67,.3)" },
        { transform: "translateY(0)", offset: .8 },
        { transform: "translateY(2px)", offset: .86 },
        { transform: "none", offset: 1 }
      ], duration);
      // Hold each pose until the next phase of the jump.
      pose = figure.firstElementChild!.animate([
        { offset: 0, backgroundPosition: "0% 0%" },
        { offset: .06, backgroundPosition: "50% 0%" },
        { offset: .19, backgroundPosition: "100% 0%" },
        { offset: .77, backgroundPosition: "50% 0%" },
        { offset: .92, backgroundPosition: "0% 0%" },
        { offset: 1, backgroundPosition: "0% 0%" }
      ].map(frame => ({ ...frame, easing: "steps(1,end)" })), duration);
    }
    return () => { observer?.disconnect(); leap?.cancel(); pose?.cancel(); };
  }, [title, index]);

  return (
    <div className="ai-perch">
      <div className="ai-mascot" ref={avatar} aria-hidden="true"><i /></div>
      <h3 className="ai-title" aria-live="polite"><span ref={label} key={title}>{title}</span></h3>
    </div>
  );
}

export function AiGallery({ initial, close }: { initial: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [index, select] = useState(initial);
  const [client, setClient] = useState(0);
  const {name, reels, longVideos} = clients[client];
  const films = [...reels, ...longVideos];
  const [slug, title, time] = films[index] ?? [];

  const isLongVideo = index >= reels.length;
  const change = (next: number) => {
    select((next + films.length) % films.length);
    if (panel.current) panel.current.scrollTop = 0;
  };
  useEffect(() => {
    const el = dialog.current!;
    if (el.showModal) el.showModal();
    else el.open = true;
    el.querySelector("button")?.focus({ preventScroll: true });
    return () => el.close?.();
  }, []);

  return (
    <dialog ref={dialog} className="ai-gallery" aria-label="AI Video Specialist"
      data-lenis-prevent="" onCancel={close}
      onKeyDown={e => { if (e.key === "Escape") close(); }}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="ai-shell">
        {slug && <div key={slug} className="ai-glow" style={{backgroundImage: "url(/videos/" + slug + ".webp)"}} />}
        <header>
          <div className="ai-clients" role="group" aria-label="Clients">
            {clients.map((item,i)=><button key={item.name} aria-pressed={client===i}
              onClick={()=>{
                if(client===i) return;
                select(0);
                setClient(i);
                if(panel.current) panel.current.scrollTop=0;
              }}>{item.name}</button>)}
          </div>
          <button onClick={close} aria-label="Close gallery">Close　×</button>
        </header>
        <div className="ai-body" data-empty={!slug} ref={panel}>
          {slug && <div className="ai-screen" data-wide={isLongVideo}>
            <video key={slug} aria-label={title} controls playsInline autoPlay
              poster={"/videos/" + slug + ".webp"} src={"/videos/" + slug + ".mp4"} />
          </div>}
          <div className="ai-library">
            {slug && <div className="ai-heading">
              <p className="ai-kicker"><i /> {isLongVideo ? "LONG VIDEO" : "REEL"} 0{isLongVideo ? index - reels.length + 1 : index + 1}　/　0{isLongVideo ? longVideos.length : reels.length}　 ·　 {time}</p>
              <div className="ai-nav">
                {[-1, 1].map(step => (
                  <button key={step} aria-label={step < 0 ? "Previous reel" : "Next reel"} onClick={() => change(index + step)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path transform={step < 0 ? "rotate(180 12 12)" : undefined} d="M3 12h17m-7-7 7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>}
            <h2 className="ai-brand">{name}</h2>
            {slug && <ReelTitle title={title} index={index} />}
            {[reels, longVideos].map((group, row) => (
              <section key={row} aria-labelledby={"ai-group-" + row}>
                <h3 id={"ai-group-" + row}>{row ? "Long Video" : "Reels"}</h3>
                {group.length === 0 ? (
                  <div className="ai-empty">
                    <svg width="28" height="22" viewBox="0 0 28 22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                      <rect x="1" y="2" width="26" height="17" rx="3" />
                      <path d="M11 7l6 3.5-6 3.5z" />
                    </svg>
                    {row ? "No long videos yet" : "No reels yet"}
                  </div>
                ) : (
                  <div className={row ? "ai-grid ai-wide" : "ai-grid"}>
                    {group.map(([id, name, duration], position) => {
                      const i = position + (row ? reels.length : 0);
                      return (
                        <button key={id} aria-label={"Play " + name} aria-pressed={i === index}
                          onClick={() => {
                            if (index === i) {
                              const player = dialog.current?.querySelector("video");
                              if (player) { player.currentTime = 0; player.play().catch(() => {}); }
                            }
                            change(i);
                          }}>
                          <span className="ai-thumb" style={{backgroundImage: "url(/videos/" + id + ".webp)"}}>
                            <span>{duration}</span>
                          </span>
                          <span className="ai-name">{name}</span>
                        </button>
        
                      );
                    })}
                  </div>
                )}
              </section>
            ))}
            {slug && <details open>
              <summary>Creative workflow</summary>
              <ol>
                <li><b>Story</b>Map the idea into a sequence of shots.</li>
                <li><b>AI visuals</b>Generate scenes and refine the look.</li>
                <li><b>Final edit</b>Time the cuts, mix sound and export in {isLongVideo ? "16:9" : "9:16"}.</li>
              </ol>
            </details>}
          </div>
        </div>
      </div>
    </dialog>
  );
}
