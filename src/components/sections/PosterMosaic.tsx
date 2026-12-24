import { useEffect, useRef } from "react";
import items from "@/data/birthday-posters.json";

export function PosterMosaic({ open }: { open: (index: number) => void }) {
  const root = useRef<HTMLElement>(null);
  const preview = useRef(open);
  useEffect(() => { preview.current = open; }, [open]);

  useEffect(() => {
    const section = root.current!;
    const rail = section.parentElement!;
    const canvas = section.querySelector("canvas")!;
    if (!window.WebGL2RenderingContext) {
      section.dataset.ready = "false";
      return;
    }
    section.style.setProperty("--stage-height", rail.clientHeight+"px");
    let stopped = false;
    let dispose = () => {};
    async function setup() {
      const [T, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("three"), import("gsap"), import("gsap/ScrollTrigger")
      ]);
      if (stopped) return;
      gsap.registerPlugin(ScrollTrigger);
      const images = await Promise.all([...items.map(p => "/birthday/thumb/" + p.id + ".webp"),
        "/lingesh-mosaic.webp"].map(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
      }));
      if (stopped) return;
      const atlas = document.createElement("canvas");
      atlas.width = 7 * 192;
      atlas.height = 5 * 240;
      const ctx = atlas.getContext("2d")!;
      const portrait = new T.Texture(images.pop()!);
      portrait.needsUpdate = true;
      images.forEach((img,i) => ctx.drawImage(img, i%7*192, Math.floor(i/7)*240,192,240));
      const tiles = new T.CanvasTexture(atlas);
      const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(40,1,1,5000);
      const cols = 15, rows = 16, count = cols * rows;
      const geometry = new T.PlaneGeometry();
      const material = new T.ShaderMaterial({
        uniforms: { tiles:{value:tiles}, photo:{value:portrait}, progress:{value:0} },
        vertexShader: `
          varying vec2 tileUV, photoUV;
          void main(){
            float id = float(gl_InstanceID);
            float art = mod(id * 13., 35.);
            vec2 cell = vec2(mod(art,7.),4.-floor(art/7.));
            tileUV = (cell + mix(vec2(.012),vec2(.988),uv))/vec2(7.,5.);
            photoUV = (vec2(mod(id,15.),15.-floor(id/15.))+uv)/vec2(15.,16.);
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
          }`,
        fragmentShader: `
          varying vec2 tileUV, photoUV;
          uniform sampler2D tiles,photo;
          uniform float progress;
          void main(){
            vec3 art = texture2D(tiles,tileUV).rgb;
            vec3 face = texture2D(photo,photoUV).rgb;
            vec3 mosaic = face * (.75 + art*.5);
            vec3 result = mix(art,mosaic,smoothstep(.22,.87,progress));
            gl_FragColor = vec4(mix(result,face,.92*smoothstep(.8,1.,progress)),1.);
          }`
      });
      const mesh = new T.InstancedMesh(geometry,material,count);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(mesh);
      const obj = new T.Object3D(), ray = new T.Raycaster();
      const cursor = new T.Vector2(), aim = new T.Vector2();
      const lift = new Float32Array(count);
      const motion = { progress:0, scatter:0 };
      let w=1,h=1,hover=-1,held=false,drag=false,x=0,y=0,frame=0;
      function draw(){
        frame=0;
        cursor.lerp(aim,.13);
        let moving = cursor.distanceToSquared(aim) > .00001;
        const p = motion.progress;
        const size = Math.min(w/cols,h/(rows*1.25))*.96;
        const spread = Math.min(w/4.6,h/4.5);
        const fit = gsap.utils.interpolate(spread,size,p);
        const depth = (1-p)*spread;
        material.uniforms.progress.value=p;
        mesh.rotation.set(-cursor.y*.075*(1-p),cursor.x*.095*(1-p),0);
        for(let i=0;i<count;i++){
          const goal = i===hover && !held ? 1 : 0;
          lift[i] += (goal-lift[i])*.19;
          if(Math.abs(lift[i]-goal)>.002) moving=true;
          const a=i*2.39996, burst=motion.scatter*spread;
          const dz = Math.sin(a)*depth*.22 + lift[i]*fit*.48;
          obj.position.set((i%cols-7)*fit+Math.cos(a)*burst,
            (7.5-Math.floor(i/cols))*fit*1.25+Math.sin(a)*burst, dz+burst*.32*Math.sin(a*3));
          const scale=fit*(.87+.131*p+.13*lift[i]);
          obj.scale.set(scale,scale*1.25,1);
          obj.rotation.set(0,Math.cos(a)*.11*(1-p),Math.sin(a*5)*(.045*(1-p)+motion.scatter*.55));
          obj.updateMatrix();
          mesh.setMatrixAt(i,obj.matrix);
        }
        mesh.instanceMatrix.needsUpdate=true;
        mesh.boundingSphere=null;
        renderer.render(scene,camera);
        if(moving) request();
      }
      function request(){ if(!frame) frame=requestAnimationFrame(draw); }
      function resize(){
        section.style.setProperty("--stage-height", rail.clientHeight+"px");
        w=canvas.clientWidth; h=canvas.clientHeight;
        if(!w || !h) return;
        renderer.setSize(w,h,false);
        camera.aspect=w/h;
        camera.position.z=h/(2*Math.tan(Math.PI/9));
        camera.updateProjectionMatrix();
        request();
      }
      section.dataset.ready="true";
      resize();
      const tween = gsap.to(motion,{progress:1,ease:"none",onUpdate:request,
        scrollTrigger:{trigger:section,scroller:rail,start:"top top",end:()=>"+="+rail.clientHeight*1.3,scrub:.25}});
      const observer = new ResizeObserver(()=>{resize();tween.scrollTrigger?.refresh();});
      observer.observe(rail);
      observer.observe(canvas);
      const events = new AbortController();
      const opts = {signal:events.signal};
      function point(e:PointerEvent){
        const r=canvas.getBoundingClientRect();
        aim.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
        ray.setFromCamera(aim,camera);
        hover=ray.intersectObject(mesh,false)[0]?.instanceId ?? -1;
        request();
      }
      canvas.addEventListener("pointerdown",e=>{
        if(!e.isPrimary || e.button!==0) return;
        point(e); held=true; drag=false; x=e.clientX; y=e.clientY;
        canvas.setPointerCapture(e.pointerId);
      },opts);
      canvas.addEventListener("pointermove",e=>{
        if(!e.isPrimary) return;
        point(e);
        if(held && !drag && Math.hypot(x-e.clientX,y-e.clientY)>7){
          drag=true;
          gsap.to(motion,{scatter:1.3,duration:.48,overwrite:"auto",onUpdate:request});
        }
      },opts);
      function release(){
        held=false; hover=-1;
        gsap.to(motion,{scatter:0,duration:.85,ease:"power3.out",overwrite:"auto",onUpdate:request});
      }
      canvas.addEventListener("pointerup",e=>{
        if(!held || !e.isPrimary) return;
        const hit=hover;
        release();
        if(!drag && hit>=0) preview.current(hit*13%items.length);
      },opts);
      canvas.addEventListener("pointercancel",release,opts);
      canvas.addEventListener("pointerleave",()=>{hover=-1;aim.set(0,0);request();},opts);
      dispose=()=>{
        events.abort();observer.disconnect();cancelAnimationFrame(frame);
        tween.scrollTrigger?.kill();gsap.killTweensOf(motion);
        mesh.dispose();geometry.dispose();material.dispose();tiles.dispose();portrait.dispose();renderer.dispose();
      };
    }
    setup().catch(()=>{section.dataset.ready="false";dispose();});
    return ()=>{stopped=true;dispose();};
  },[]);

  return <section className="poster-mosaic" ref={root} aria-label="Interactive poster portrait">
    <div>
      <div className="mosaic-copy">
        <small>35 POSTERS &nbsp; / &nbsp; 01 PORTRAIT</small>
        <h3>Every pixel of me is <em>a piece of my work.</em></h3>
        <p>Scroll to assemble ↓ &nbsp; Drag to scatter</p>
        <button onClick={()=>root.current?.parentElement?.scrollTo({top:root.current.offsetHeight})}>Browse posters ↓</button>
      </div>
      <canvas aria-label="Lingesh’s portrait made from birthday posters" />
    </div>
  </section>;
}
