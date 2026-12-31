import { useEffect, useRef } from "react";

export function GoldenReel({ images, paused, select }: {
  images: string[]; paused: boolean; select: (index: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stopped = useRef(paused);
  useEffect(() => { stopped.current = paused; }, [paused]);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const pitch = 640;
    const atlas = document.createElement("canvas");
    atlas.width = pitch;
    atlas.height = 452;
    const film = atlas.getContext("2d")!;
    const gold = film.createLinearGradient(0, 0, 0, 452);
    ["#fff1b4","#ad661c","#f8c258","#ffdf89","#975415","#fff1b4"].forEach((c,i) => gold.addColorStop(i/5,c));
    film.fillStyle = gold;
    film.fillRect(0,0,atlas.width,452);
    film.fillStyle = "#100c07";
    for (let x=0; x<atlas.width; x+=32) {
      for (const y of [8,418]) {
        film.beginPath();
        film.roundRect(x+6,y,20,26,4);
        film.fill();
      }
    }
    let dirty = true, frame = 0, last = 0, offset = 0;
    // Keep only the visible prints and a small buffer in memory.
    const prints = new Map<number, HTMLCanvasElement>();
    function getPrint(index: number) {
      const cached = prints.get(index);
      if (cached) return cached;
      const print = document.createElement("canvas");
      print.width = pitch;
      print.height = atlas.height;
      const surface = print.getContext("2d")!;
      surface.drawImage(atlas,0,0);
      surface.fillStyle = "#17130e";
      surface.fillRect(7,46,626,360);
      const img = new Image();
      img.onload = () => {
        if (prints.get(index) !== print) return;
        surface.drawImage(img,7,46,626,360);
        dirty = true;
      };
      img.src = images[index];
      prints.set(index,print);
      return print;
    }
    // Sample a folded strip from its distant end to the near edge.
    type Slice = {x:number; y:number; h:number; u:number; du:number; shade:number};
    const slices: Slice[] = [];
    function resize() {
      const scale = Math.min(devicePixelRatio, 1.5);
      const w = canvas.width = Math.round(canvas.clientWidth*scale);
      const h = canvas.height = Math.round(canvas.clientHeight*scale);
      const size = Math.min(w*.55,h*.49);
      slices.length = 0;
      let u = 0;
      function arc(from:number,to:number, point:(t:number)=>number[], back=false) {
        const steps = Math.ceil(Math.abs(to-from)*w/2);
        for(let i=0;i<steps;i++) {
          const t = i/steps;
          const [y, height, shade] = point(t);
          const du = pitch * 2 / (height * size * 1.42);
          slices.push({x:Math.floor(from*w)+(to>from?i*2:-i*2),y:y*h-height*size/2,h:height*size,u,du,shade:back?.83:shade});
          u += du;
        }
      }
      arc(-.02,.78,t=>[.48-.265*Math.sin(t*1.65),.58-.32*t,.2+.39*t]);
      arc(.78,.215,t=>[.216+.245*t+.045*Math.sin(t*Math.PI),.26+.3*t,0],true);
      arc(.215,1.02,t=>[.461+.212*Math.sin(t*Math.PI)-.09*t,.56+.44*Math.sin(t*Math.PI)-.2*t,.36-.36*Math.sin(t*Math.PI)]);
      const centre = slices.findLast(s=>s.x<=w/2)?.u ?? 0;
      for (const s of slices) s.u += pitch*images.length + pitch/2-centre;
      dirty = true;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const period = pitch*images.length;
    function draw(now:number) {
      frame = requestAnimationFrame(draw);
      if (!slices.length) return;
      if (stopped.current && !dirty) { last=now; return; }
      if (!stopped.current && last) offset = (offset+Math.min(80,now-last)*pitch/4100)%period;
      last=now;
      dirty=false;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle="#ffd67a";
      for(let i=1;i<450;i++) {
        const x=(Math.sin(i*749.1)*.5+.5)**2;
        const y=(Math.cos(i*56.7)*.5+.5)*.48;
        const side=i%2;
        ctx.globalAlpha=.48*(1-x)*(1-y*2);
        ctx.fillRect((side?x:1-x)*canvas.width,(side?y:1-y)*canvas.height+5*Math.sin(i+offset/180),1+i%2,1+i%2);
      }
      ctx.globalAlpha=1;
      ctx.fillStyle="#0d0905";
      const visible = new Set<number>();
      for(const s of slices) {
        const u = (s.u + offset + period) % period;
        const index = Math.floor(u / pitch);
        visible.add(index);
        ctx.drawImage(getPrint(index), Math.min(u % pitch,pitch-s.du),0,s.du,452,s.x,s.y,2,s.h);
        ctx.globalAlpha=Math.max(0,s.shade);
        ctx.fillRect(s.x,s.y,2,s.h);
        ctx.globalAlpha=1;
      }
      const next = (Math.floor((slices.at(-1)!.u + offset + period) / pitch) + 1) % images.length;
      visible.add(next);
      getPrint(next);
      for (const index of prints.keys()) if (!visible.has(index)) prints.delete(index);
    }
    function click(e:MouseEvent) {
      const rect=canvas.getBoundingClientRect();
      const x=(e.clientX-rect.left)*canvas.width/rect.width;
      const y=(e.clientY-rect.top)*canvas.height/rect.height;
      const hit=slices.findLast(s=>x>=s.x && x<s.x+2 && y>=s.y && y<s.y+s.h);
      if(hit) select(Math.floor(((hit.u+offset+period)%period)/pitch));
    }
    canvas.addEventListener("click",click);
    frame=requestAnimationFrame(draw);
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("click",click);
      prints.clear();
    };
  },[images,select]);
  return <div className="golden-stage">
    <canvas ref={ref} aria-label="Moving film reel of Chapler thumbnails" />
    <p>Tap a frame to enlarge</p>
  </div>;
}
