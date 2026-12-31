import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import trends from "@/data/thalapathy-posters.json";
import movies from "@/data/movie-posters.json";
import birthdays from "@/data/birthday-posters.json";
import "./PosterGallery.css";

export const prints = ["regina", "jyothika", "kamal", "nayanthara", "nivetha"];
export const films = ["96", "asuran", "vaaranam", "iyarkai"];
const number = (i: number) => String(i + 1).padStart(2, "0");
const collections = [
  {title:"Birthday Posters", items:birthdays, thumb:"/birthday/thumb/"},
  {title:"Movie Anniversary", items:movies, thumb:"/movie/thumb/"},
  {title:"Social Media Thalapathy Movie Trend", items:trends, thumb:"/thalapathy/thumb/"}
];

export function PosterGallery({ close }: { close: () => void }) {
  const [collection, setCollection] = useState(0);
  const {items, thumb, title:sectionTitle} = collections[collection];
  const half = Math.floor(items.length/2);
  const wrap = (i:number) => (i + items.length) % items.length;
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const enlarged = useRef<HTMLImageElement>(null);
  const [active, focusPrint] = useState(0);
  const step = (offset:number) => focusPrint(i=>wrap(i+offset));
  const drag = useRef({start:0,moved:false});
  const [holding, hold] = useState(false);
  const [index, select] = useState<number | null>(null);
  const [paused, pause] = useState(false);
  const [reduced, reduce] = useState(false);
  const [query, search] = useState("");
  const [list, toggle] = useState(false);
  const term = query.trim().toLowerCase();
  const flat = list || !!term || reduced;
  const results = items.map((item,i)=>({...item,i})).filter(item=>
    item.title.toLowerCase().includes(term) || number(item.i)===term);
  const move = (step:number) => select(i => i===null ? null : wrap(i+step));

  useEffect(()=>{
    const el = dialog.current!;
    if (el.showModal) el.showModal();
    else el.open=true;
    const media=window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const change=()=>reduce(!!media?.matches);
    change();
    media?.addEventListener?.("change",change);
    return ()=>{media?.removeEventListener?.("change",change);el.close?.();};
  },[]);

  useEffect(()=>{
    if(flat || paused || holding || index!==null) return;
    const timer=window.setTimeout(()=>focusPrint(i=>(i+1)%items.length),4800);
    return ()=>window.clearTimeout(timer);
  },[active,flat,paused,holding,index,items.length]);

  useLayoutEffect(()=>{
    if(index===null || reduced) return;
    const img=enlarged.current;
    const tile=stage.current?.querySelector<HTMLElement>('[data-print="'+index+'"]');
    if(!img || !tile || !img.animate) return;
    const a=tile.getBoundingClientRect(), b=img.getBoundingClientRect();
    const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
    const from="translate("+dx+"px,"+dy+"px) scale("+a.width/Math.max(1,b.width)+")";
    const animation=img.animate([{transform:from},{transform:"none"}],{duration:440,easing:"cubic-bezier(.22,.78,.2,1)",fill:"both"});
    return ()=>animation.cancel();
  },[index,reduced]);

  function back(){
    const img=enlarged.current;
    const animation=img?.getAnimations?.()[0];
    if(animation && !reduced){
      animation.playbackRate=-1.4;
      animation.play();
      animation.onfinish=()=>select(null);
    } else select(null);
    search("");
  }

  return <dialog ref={dialog} className="orbit-room" data-lenis-prevent="" aria-labelledby="print-heading"
    onCancel={close} onKeyDown={e=>{
      if(index===null){
        if(flat || e.target instanceof HTMLInputElement) return;
        if(e.key==="ArrowRight") step(1);
        if(e.key==="ArrowLeft") step(-1);
        return;
      }
      if(e.key==="ArrowRight") move(1);
      if(e.key==="ArrowLeft") move(-1);
    }}>
    <div className="orbit-shell">
      {!flat && <div className="cinema-light" key={active} style={{backgroundImage:"url("+thumb+items[active].id+".webp)"}}/>}
      <header>
        <h2 id="print-heading">CHAPLER MEDIAMAX PR WORKS</h2>
        {index===null && <div className="poster-collections" role="group" aria-label="Poster collections">
          {collections.map(({title},i)=><button key={title} aria-current={collection===i}
            onClick={()=>{
              if(collection===i) return;
              search("");
              focusPrint(0);
              setCollection(i);
            }}>{title}</button>)}
        </div>}
        {index!==null ? <button onClick={back}>Poster wall</button> : <>
          {!reduced && <button onClick={()=>{search("");toggle(!flat);}}>{flat?"Motion":"Grid"}</button>}
          {!flat && <button onClick={()=>pause(!paused)}>{paused?"Play":"Pause"}</button>}
        </>}
        <button aria-label="Close gallery" onClick={close}>×</button>
      </header>
      <div className="orbit-body" data-open={index!==null}>
        <div key={collection+(flat?"grid":"orbit")} ref={stage} className={flat?"orbit-grid":"orbit-space"} inert={index!==null}
          onPointerDown={e=>{
            if(flat) return;
            hold(true);
            drag.current={start:e.clientX,moved:false};
          }}
          onPointerMove={e=>{
            if(flat || !e.buttons || Math.abs(e.clientX-drag.current.start)<9) return;
            drag.current.moved=true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={()=>hold(false)}
          onPointerUp={e=>{
            hold(false);
            const dx=e.clientX-drag.current.start;
            if(!flat && Math.abs(dx)>35) step(dx<0?1:-1);
          }}>
          {results.map(({id,title,i})=>{
            const offset=wrap(i-active+half)-half;
            const distance=Math.abs(offset);
            return <button key={id} data-print={i} aria-label={title}
              tabIndex={flat || !offset ? 0 : -1}
              style={flat?undefined:{
                zIndex:10-distance,opacity:distance>2?0:1,
                pointerEvents:distance>2?"none":"auto",
                transform:"translate(-50%,-50%) translateX("+
                  Math.sign(offset)*[0,97,163,220][Math.min(distance,3)]+"%) rotateY("+
                  -Math.sign(offset)*Math.min(distance,2)*19+"deg) scale("+[1,.81,.63,.55][Math.min(distance,3)]+")",
                filter:"brightness("+[1,.56,.27][Math.min(distance,2)]+")"
              }}
              aria-pressed={index===i || (index===null && i===active)} onClick={e=>{
                if(!flat && e.detail && drag.current.moved) return;
                focusPrint(i);
                select(i);
              }}>
              <Image unoptimized draggable={false} src={!flat && distance<=1?items[i].src:thumb+id+".webp"} alt="" width={480} height={600}/>
              {flat && <span>{number(i)} · {title}</span>}
            </button>;
          })}
          {!results.length && <p>No posters found</p>}
        </div>
        {!flat && index===null && <div className="cinema-caption">
          <button aria-label="Previous artwork" onClick={()=>step(-1)}>←</button>
          <div><small>{sectionTitle} · {number(active)} / {items.length}</small>
          <h3 key={active}>{items[active].title}</h3></div>
          <button aria-label="Next artwork" onClick={()=>step(1)}>→</button>
        </div>}
        {index!==null && <div className="orbit-view" onClick={back}
          onTouchStart={e=>{drag.current.start=e.touches[0].clientX;}}
          onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-drag.current.start;if(Math.abs(dx)>48)move(dx<0?1:-1);}}>
          <button aria-label="Previous poster" onClick={e=>{e.stopPropagation();move(-1);}}>←</button>
          <figure onClick={e=>e.stopPropagation()}>
            <Image ref={enlarged} key={index} unoptimized loading="eager" src={items[index].src} width={1440} height={1800} alt={items[index].title+" poster"}/>
            <figcaption aria-live="polite"><span>{number(index)} / {items.length}</span> {items[index].title}</figcaption>
          </figure>
          <button aria-label="Next poster" onClick={e=>{e.stopPropagation();move(1);}}>→</button>
        </div>}
      </div>
      <footer>
        {index===null && <span role="status">{results.length} / {items.length}</span>}
        <p>{index!==null?"Swipe or use the arrows":flat?"Select a poster":"Swipe to browse · Click to enlarge"}</p>
        <input type="search" aria-label="Search posters" placeholder="Search posters" value={query} disabled={index!==null} onChange={e=>search(e.target.value)}/>
      </footer>
    </div>
  </dialog>;
}
