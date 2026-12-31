import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {gsap} from "gsap";

const clamp=(v:number)=>Math.min(1,Math.max(0,v));
const ramp=(a:number,b:number,t:number)=>clamp((t-a)/(b-a));
const smooth=(a:number,b:number,t:number)=>T.MathUtils.smoothstep(t,a,b);
const mix=T.MathUtils.lerp;
const vertexShader=`
varying vec2 v;
void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

export async function roadScene(root:HTMLElement,finish:()=>void,cancelled:()=>boolean){
  const loader=new T.TextureLoader();
  const paths=["/intro/car.png","/intro/driver.png","/intro/forest.png","/port-poster.webp",
    ...["amc-teashop","business-psychology","karan","codez-sheru","a-little-wish","codez-vibe-coding"].map(s=>"/videos/"+s+".webp")];
  const textures=await Promise.all(paths.map(p=>loader.loadAsync(p)));
  if(cancelled()){textures.forEach(t=>t.dispose());return;}
  textures.forEach(t=>t.colorSpace=T.SRGBColorSpace);
  const canvas=root.querySelector("canvas")!;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(20,1,1,8000);
  const world=root.querySelector<HTMLElement>(".road-world")!;
  const forest=root.querySelector<HTMLElement>(".road-forest")!;
  const hero=document.querySelector<HTMLElement>("#top");
  const originalFilter=hero?.style.filter||"";
  const original=hero?.style.transform||"";
  const group=(parent:T.Object3D,x=0,y=0,z=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  };
  function mesh<G extends T.BufferGeometry,M extends T.Material>(parent:T.Object3D,geometry:G,material:M,x=0,y=0,z=0){
    const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  const solid=(color:number)=>new T.MeshStandardMaterial({color,roughness:.48,metalness:.22});
  const box=(p:T.Object3D,w:number,h:number,d:number,c:number,x:number,y:number,z:number,r=2)=>
    mesh(p,new RoundedBoxGeometry(w,h,d,2,r),solid(c),x,y,z);
  const ball=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
    const b=mesh(p,new T.SphereGeometry(1,18,14),solid(c),x,y,z);b.scale.set(w,h,d);return b;
  };
  const sun=new T.DirectionalLight(0xffdfac,3);sun.position.set(-8,10,6);
  const rim=new T.DirectionalLight(0xffbd62,4);rim.position.set(2,5,-5);
  scene.add(sun,rim,new T.HemisphereLight(0xfff5dc,0xb79878,1.5));
  const car=group(scene),body=group(car,0,165),rack=group(body,-40,185,-50);
  // Wheel pixels rotate in their own local coordinates, countering chassis pitch.
  const paint=new T.ShaderMaterial({vertexShader,transparent:true,uniforms:{
    image:{value:textures[0]},spin:{value:0},pitch:{value:0},blur:{value:0}},
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D image;
      uniform float spin,pitch,blur;
      mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        vec2 size=vec2(2172.,724.);
        vec2 hub=vec2(v.x<.5?527.:1749.,145.);
        vec2 p=(v-.5)*size;
        vec2 d=rot(pitch)*p+size*.5-hub;
        vec2 uv=v;
        if(length(d)<154.)uv=(hub+rot(spin)*d)/size;
        else if(length(p+size*.5-hub)<151.)uv=(hub+normalize(p+size*.5-hub)*152.)/size;
        vec4 col=texture2D(image,uv);
        if(blur>.0001){
          for(int j=1;j<6;j++)col+=texture2D(image,uv+vec2(float(j)*blur,0.));
          col/=6.;
        }
        if(col.a<.02)discard;
        gl_FragColor=col;
        #include <colorspace_fragment>
      }`});
  const chassis=mesh(body,new T.PlaneGeometry(1000,333.33),paint);
  chassis.renderOrder=1;
  box(body,275,77,6,0x17170e,0,95,-12);
  const wheel=mesh(body,new T.TorusGeometry(18,2.7,8,28),solid(0x412816),131,60,4);
  wheel.rotation.y=1.18;
  wheel.rotation.z=.32;
  const shadow=(width:number,height:number)=>mesh(scene,new T.PlaneGeometry(width,height),
    new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader,uniforms:{strength:{value:.95}},
      fragmentShader:`varying vec2 v;uniform float strength;
      void main(){gl_FragColor=vec4(0.015,0.009,0.003,strength*(1.-smoothstep(.04,.52,length(v-.5))));}`}),0,0,-100);
  // A separate ground strip shares the camera's projection with the tyre contacts.
  const clock={value:0};
  const road=mesh(scene,new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    vertexShader,transparent:true,depthWrite:false,
    uniforms:{plate:{value:textures[2]},time:clock,aspect:{value:1}},
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D plate;
      uniform float time,aspect;
      void main(){
        float y=v.y-.8;
        float track=smoothstep(4.55,5.8,time);
        float u=.5+(v.x-.5)*min(1.,aspect*.56);
        float row=y*.84+.052;
        float gravel=.006+abs(mod(row-.006,.16)-.08);
        vec3 color=texture2D(plate,vec2(u,row<.006 ? .092-gravel : row)).rgb;
        color*=mix(1.,.21,track)*(.74+.26*smoothstep(-.2,.0,y));
        gl_FragColor=vec4(color,1.-smoothstep(.095,.195,y));
        #include <colorspace_fragment>
      }`
  }),0,0,-120);
  road.renderOrder=-5;
  const shade=shadow(1240,62),contact=shadow(245,24);
  // Shoulder, elbow, wrist and finger pivots are in driver-local units.
  const driver=group(body,52,57,3);
  ball(driver,0,4,1,36,17,9,0x444628);
  ball(driver,0,13,3,14,12,8,0x975331);
  for(const side of [-1,1]){
    ball(driver,side*16,9,4,18,7,6,0x62613c).rotation.z=.46*side;
    box(driver,1.4,12,1.4,0xbba979,side*7,-1,11);
  }
  ball(driver,-4,12,2,26,12,9,0x565437);
  const atlas=textures[1];atlas.repeat.set(1/3,.5);
  const head=mesh(driver,new T.PlaneGeometry(99,99),new T.MeshBasicMaterial({map:atlas,alphaTest:.48}),0,46,14);
  const shoulder=group(driver,20,1,19);
  ball(shoulder,14,0,0,23,10,9,0x454928);
  const elbow=group(shoulder,29,0,0);
  ball(elbow,12,0,0,17,8,7,0x545434);
  const wrist=group(elbow,32,0,1);
  const skin=0xb5683b;
  ball(wrist,3,0,0,10,8,5,skin);
  ball(wrist,3,7,2,7,3,3,skin).rotation.z=.7;
  const fingers=Array.from({length:4},(_,i)=>{
    const joint=group(wrist,9,5-i*3.4,1);
    ball(joint,3,0,0,5,1.9,2,skin);
    const tip=group(joint,6,0,0);
    ball(tip,2,0,0,4-i*.4,1.75,1.8,skin);
    return {joint,tip};
  });
  box(rack,298,6,94,0x968371,0,-4,0);
  for(const x of [-108,108])box(rack,8,26,8,0xa49278,x,-15,48);
  for(const y of [0,12])box(rack,300,3,3,0xdbc49d,0,y,54);

  const sets=Array.from({length:6},(_,i)=>{
    const tv=group(rack,i%2?69:-69,53+Math.floor(i/2)*101,0);
    box(tv,135,100,92,[0x28221d,0x926039,0x877f70,0x523120,0x34251c,0x594533][i],0,0,0,7);
    box(tv,130,94,6,0xb29b76,0,0,46,3);
    box(tv,127,91,6,0x211e19,0,0,48);
    box(tv,104,85,8,0x080805,-9,0,51,4);
    for(const y of [31,11]){
      mesh(tv,new T.CylinderGeometry(8,8,6,24),solid(0xb5a282),53,y,54).rotation.x=Math.PI/2;
      box(tv,2,11,1,0x241b11,53,y,58).rotation.z=.6;
    }
    for(let j=0;j<9;j++)box(tv,14,1,2,0x897964,53,-10-j*4,52);
    if(i>3) for(const sign of [-1,1])box(tv,1.6,37,1.6,0xd8c59e,sign*11,61,-20).rotation.z=-sign*.6;
    const mat=new T.ShaderMaterial({vertexShader,uniforms:{time:clock,image:{value:textures[4+i]},hero:{value:textures[3]},portal:{value:i===4?1:0}},
      fragmentShader:`
      varying vec2 v;uniform sampler2D image,hero;uniform float time,portal;
      void main(){
        vec2 p=v-.5;
        vec2 uv=p*(1.+.13*dot(p,p))+.5;
        float on=portal*smoothstep(5.75,5.85,time);
        float noise=fract(sin(dot(floor(v*vec2(250.,170.)),vec2(12.9898,78.233))+floor(time*30.))*43758.54);
        vec3 c=texture2D(image,vec2(uv.x,uv.y*.64+.18)).rgb;
        if(portal>.5 && time>4.6)c*=1.-smoothstep(4.6,5.,time);
        if(on>0.){
          float power=smoothstep(5.93,6.2,time);
          float line=1.-smoothstep(.005+.52*power,.02+.52*power,abs(p.y));
          vec2 q=vec2(uv.x,p.y*.72+.5);
          vec3 rgb=vec3(texture2D(hero,q+vec2(.008,0.)).r,texture2D(hero,q).g,texture2D(hero,q-vec2(.008,0.)).b);
          c=mix(vec3(1.),mix(vec3(noise),rgb,smoothstep(6.08,6.36,time)),power)*line*on;
        }
        if(portal>.5)c*=1.-smoothstep(6.28,6.48,time);
        c*=.88+.10*sin(v.y*360.)+.04*sin(time*74.);
        c+=.075*smoothstep(.35,1.,v.y)*(1.-v.x);
        gl_FragColor=vec4(mix(c,vec3(.003),smoothstep(.47,.53,max(abs(uv.x-.5),abs(uv.y-.5)))),1.);
        #include <colorspace_fragment>
      }`});
    mesh(tv,new T.PlaneGeometry(99,79),mat,-9,0,56);
    return tv;
  });
  const ropes=[-1,1].map(sign=>{
    const rope=group(rack,sign*120,0,62);
    box(rope,4,310,4,0xd19a58,0,155,0);
    return rope;
  });
  box(rack,278,4,4,0xc99659,0,155,63);
  const loose=sets[4];
  const dust=new T.BufferGeometry();
  const points=new Float32Array(420*3);
  dust.setAttribute("position",new T.BufferAttribute(points,3));
  const motes=new T.Points(dust,new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{time:clock},vertexShader:`
    uniform float time;varying float fade;
    void main(){
      vec3 p=position;
      float id=float(gl_VertexID);
      bool smoke=id>279.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=smoke?58.:2.+mod(id,4.);
      fade=smoke?.06:.7*(.55+.45*sin(time*2.+id));
    }`,fragmentShader:`varying float fade;void main(){
      gl_FragColor=vec4(1.,.76,.37,fade*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`}));
  motes.frustumCulled=false;motes.renderOrder=3;scene.add(motes);

  let W=0,H=0,aspect=1,h=850;
  function resize(){
    W=root.clientWidth;H=root.clientHeight;aspect=W/H;
    h=Math.max(825,1120/aspect);
    renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));
    renderer.setSize(W,H,false);
    road.scale.set(h*aspect*1.2,h,1);
    road.position.y=-h*.30;
    road.material.uniforms.aspect.value=aspect;
    camera.aspect=aspect;
    camera.fov=2*Math.atan(h/6000)*180/Math.PI;
  }
  resize();
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(root);
  const projected=new T.Vector3();
  const state={t:0};
  function draw(){
    const t=clock.value=state.t;
    const reach=h*aspect*.5+620;
    const enter=ramp(.5,1.8,t),exit=ramp(4,5.3,t);
    const x=reach*(exit*exit-(1-enter)**2);
    const brake=t<1.72?0:Math.sin((t-1.72)*18)*Math.exp(-6*(t-1.72));
    const pitch=-.032*brake+.012*smooth(4,4.25,t)+.0015*Math.sin(t*39)*(1-enter);
    car.position.x=shade.position.x=x;
    body.rotation.z=paint.uniforms.pitch.value=pitch;
    paint.uniforms.spin.value=(x+reach)/71;
    paint.uniforms.blur.value=.002*Math.max(1-enter,exit);
    rack.rotation.z=2*pitch+.003*Math.sin(t*27);
    ropes[0].rotation.z=-.23+.5*smooth(4.4,4.85,t);
    ropes[0].scale.y=1-.34*smooth(4.42,4.94,t);
    ropes[1].rotation.z=.23;
    const turn=smooth(2.26,2.64,t)-smooth(3.74,4.03,t);
    const pose=turn<.27?0:turn<.8?1:t<2.7?2:t<2.8?3:t<2.97?2:t<3.2?4:t<3.48?5:4;
    atlas.offset.set((pose%3)/3,pose<3?.5:0);
    head.rotation.z=-brake*.24+turn*.095*Math.cos(t*6);
    head.position.x=brake*13+6*(1-turn);
    head.position.y=46+Math.sin(t*5)*1.3+turn*3;
    const wave=smooth(2.52,2.93,t)-smooth(3.65,4.03,t);
    const point=smooth(3.22,3.5,t);
    shoulder.rotation.z=-.45+wave*.44;
    elbow.rotation.z=.6+wave*(1.13-point*1.25);
    wrist.rotation.z=-.15+wave*(.25+Math.sin(t*16)*.21);
    fingers.forEach(({joint,tip},i)=>{
      const curl=wave*(point*(i===0?0:1)+(1-point)*(.5+.5*Math.cos(22*t)));
      joint.rotation.y=-1.28*curl;tip.rotation.y=-1.54*curl;
    });
    const fall=ramp(4.5,5.58,t);
    if(t>=4.5 && loose.parent===rack) scene.attach(loose);
    if(t>=4.5){
      const bounce=ramp(5.58,5.82,t);
      loose.position.set(reach*(.5/1.3)**2-125+fall*109,
        51+552*(1-fall*fall)+12*Math.sin(Math.PI*bounce),-50+fall*150);
      loose.rotation.set(.23*Math.sin(fall*Math.PI),-.6*Math.sin(fall*Math.PI),.96*Math.sin(fall*Math.PI)-.09*Math.sin(bounce*Math.PI));
    }
    contact.visible=t>=4.5;
    contact.position.set(loose.position.x,-1,88);
    contact.material.uniforms.strength.value=.94*fall**4;
    const follow=smooth(4.57,5.83,t);
    const hit=Math.sin(t*91)*(brake*5+3*Math.sin(Math.PI*ramp(3.22,3.44,t))+4*Math.sin(Math.PI*ramp(5.58,5.76,t)));
    const close=smooth(5.78,6.65,t);
    const push=ramp(6.6,7.92,t);
    const screenZoom=Math.max(h/72,h*aspect/91)*.948;
    const framing=h/825;
    const zoom=mix(1,1.68*framing,follow)+close*1.32*framing+(screenZoom-3*framing)*push**3;
    camera.position.set(follow*(loose.position.x-9)+hit,
      mix(h*mix(.34,.44,smooth(.55,1,aspect)),51,follow)+hit*.65,3000);
    camera.zoom=zoom;camera.updateProjectionMatrix();
    forest.style.transform="translateX("+(-1.9*enter-1.6*exit)+"%) scale("+ (1+follow*.09+push*.22)+")";
    forest.style.filter="brightness("+(1-.68*close)+")";
    for(let i=0;i<420;i++){
      const k=i*3;
      if(i<280){
        points[k]=Math.sin(i*183.36)*h*aspect*.55+Math.sin(i+t)*12;
        points[k+1]=(i*77.72+t*14)%h;
        points[k+2]=Math.cos(i*31)*260;
      }else{
        const impact=t>5.38;
        const age=t-(impact?5.55:t>=4?4.1:.61)-(i%47)*.018;
        points[k]=(impact?loose.position.x: x-268)-age*(impact?150:430)*(impact?Math.sin(i):1);
        points[k+1]=age>0&&age<1.2?age*(45+40*Math.sin(i*42)):-400;
        points[k+2]=165;
      }
    }
    dust.attributes.position.needsUpdate=true;
    renderer.render(scene,camera);
    // Open a viewport through the glass to the mounted hero itself.
    if(t>6.29 && hero){
      projected.set(loose.position.x-9,51,156).project(camera);
      const cx=(1+projected.x)*W/2,cy=(1-projected.y)*H/2;
      const unit=H/h*zoom*3000/2844;
      const power=smooth(6.29,6.52,t);
      const w=unit*98, height=unit*78*power;
      const l=cx-w/2,r=cx+w/2,u=cy-height/2,b=cy+height/2;
      root.style.clipPath="polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,"+
        [[l,u],[r,u],[r,b],[l,b],[l,u]].map(([a,b])=>a+"px "+b+"px").join(",")+")";
      const scale=Math.min(1,Math.max(w/W,height/H));
      const lens=1-smooth(7.15,7.86,t);
      hero.style.filter=lens?"brightness("+(1+.15*lens)+") blur("+(lens*.8)+"px)":originalFilter;
      hero.style.transform="translate("+(cx-W/2)+"px,"+(cy-H/2)+"px) scale("+scale+")";
    }
  }
  const tl=gsap.timeline({onComplete:finish,onUpdate:draw});
  tl.to(state,{t:8,duration:8,ease:"none"},0)
    .to(world,{opacity:1,duration:.5},0)
    .fromTo(root.querySelectorAll("text"),{y:560,opacity:0,filter:"blur(13px)"},
      {y:0,opacity:1,filter:"blur(0px)",duration:.45,stagger:.04,ease:"back.out(1.24)"},2.8)
    .to(root.querySelector(".road-type"),{xPercent:115,scaleX:1.6,filter:"blur(18px)",opacity:0,duration:.32,ease:"power3.in"},4)
    .to(root.querySelector("button"),{opacity:0,duration:.3},5.9);
  return ()=>{
    tl.kill();resizeObserver.disconnect();
    if(hero){hero.style.transform=original;hero.style.filter=originalFilter;}
    scene.traverse(o=>{
      if(o instanceof T.Mesh || o instanceof T.Points){
        o.geometry.dispose();o.material.dispose();
      }
    });
    textures.forEach(t=>t.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  };
}


