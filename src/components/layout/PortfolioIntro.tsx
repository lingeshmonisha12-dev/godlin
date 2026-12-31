"use client";

import { useLenis } from "lenis/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SITE } from "@/data/site";

export function PortfolioIntro() {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [run, setRun] = useState(1);
  useLayoutEffect(()=>{
    const replay = () => setRun(2);
    window.addEventListener("replay-intro", replay);
    return ()=>window.removeEventListener("replay-intro",replay);
  },[]);
  useLayoutEffect(()=>{
    if(!run) return;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    if(media.matches){
      setRun(0);
      return;
    }
    const finish=()=>setRun(0);
    const node=root.current!;
    let disposed=false;
    let release: (()=>void)|undefined;
    let timeout=window.setTimeout(finish,10000);
    const skip=node.querySelector("button")!;
    skip.addEventListener("click",finish);
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")finish();};
    window.addEventListener("keydown",escape);
    media.addEventListener?.("change",finish);

    const main=document.querySelector("main");
    if(main) main.inert=true;
    // Keep browser scroll restoration from moving the hero out of the TV portal.
    const restoration=history.scrollRestoration;
    history.scrollRestoration="manual";
    const resetTop=()=>{
      if(window.scrollY) window.scrollTo({top:0,behavior:"instant"});
    };
    resetTop();
    window.addEventListener("scroll",resetTop,{passive:true});
    if(window.WebGL2RenderingContext){
      import("./roadScene").then(async ({roadScene})=>{
        if(disposed)return;
        const cleanup=await roadScene(node,finish,()=>disposed);
        if(disposed) cleanup?.();
        else {
          clearTimeout(timeout);
          timeout=window.setTimeout(finish,13000);
          release=cleanup;
        }
      }).catch(error=>{console.error("Road intro",error);if(!disposed)finish();});
    } else {
      queueMicrotask(()=>{if(!disposed)finish();});
    }
    return ()=>{
      window.removeEventListener("scroll",resetTop);
      history.scrollRestoration=restoration;
      disposed=true;
      clearTimeout(timeout);
      release?.();
      skip.removeEventListener("click",finish);
      window.removeEventListener("keydown",escape);
      media.removeEventListener?.("change",finish);
      if(main)main.inert=false;
    };
  },[run]);
  useEffect(()=>{
    if(!run)return;
    const html=document.documentElement, prev=html.style.overflow;
    html.style.overflow="hidden";
    lenis?.stop();
    return ()=>{html.style.overflow=prev;lenis?.start();};
  },[run,lenis]);
  if(!run)return null;
  return <div className="portfolio-intro" ref={root} role="status" aria-label={SITE.preloaderLabel}>
    <div className="road-world" aria-hidden="true">
      <div className="road-forest"/>
      <svg viewBox="0 0 900 500" preserveAspectRatio="none" className="road-type">
        {Array.from("LET'S GO",(c,i)=><text key={i} x={[0,120,245,365,412,0,590,747][i]} y="455"
          textLength={[113,117,115,42,132,0,148,150][i]} lengthAdjust="spacingAndGlyphs">{c}</text>)}
      </svg>
      <canvas/>
    </div>
    <button type="button">Skip Intro ↗</button>
  </div>;
}
