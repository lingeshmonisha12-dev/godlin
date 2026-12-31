"use client";

import { PosterGallery, prints, films } from "./PosterGallery";
import { AiGallery } from "./AiGallery";
import works from "@/data/chapler-thumbnails.json";
import "./ThumbnailGallery.css";
import { GoldenReel } from "./GoldenReel";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { CardGreeting, ShowreelCover, type CoverFrame } from "./ShowreelCover";
import { PROJECTS } from "@/data/projects";
import type { Project } from "@/data/types";

const posterLift = 0.02;

const filmPrints = [8, 7, 4, 9];
const thumbnails = works.map(work => work.src);

function ThumbnailGallery({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [grid, setGrid] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [active, select] = useState<number | null>(null);
  const move = (step: number) => select(i => i === null ? null : (i + step + thumbnails.length) % thumbnails.length);
  useEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog ref={dialog} className="chapler-gallery" aria-label="Chapler thumbnails" data-lenis-prevent
      onCancel={event => { event.preventDefault(); active === null ? close() : select(null); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
      <header>
        <h2>Thumbnails</h2>
        <span>{active === null ? thumbnails.length + " WORKS" : `${String(active + 1).padStart(2, "0")} / ${thumbnails.length}`}</span>
        {active === null && <>
          {!grid && <button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
          <button onClick={() => setGrid(!grid)}>{grid ? "Reel" : "Grid"}</button>
        </>}
        <button onClick={close}>Close ×</button>
      </header>
      {!grid && active === null && <GoldenReel images={thumbnails} paused={paused} select={select} />}
      <div className="chapler-grid" hidden={!grid || active !== null}>
        <img src="/channels4_banner.jpg" alt="Chapler channel banner" />
        {grid && thumbnails.map((src, i) => (
          <button key={src} aria-label={works[i].title} onClick={() => select(i)}>
            <img loading="lazy" src={src} alt="" width="1280" height="720" />
          </button>
        ))}
      </div>
      {active !== null && <div className="chapler-preview">
        <img src={thumbnails[active]} alt={works[active].title} />
        <button onClick={() => move(-1)} aria-label="Previous thumbnail">←</button>
        <button onClick={() => select(null)}>{grid ? "All thumbnails" : "Back to reel"}</button>
        <button onClick={() => move(1)} aria-label="Next thumbnail">→</button>
      </div>}
    </dialog>
  );
}
// Two continuous openings around the foreground figure and stacks of books.
const filmWindows = [
  "M11 346 Q12 325 32 332 Q345 439 652 467 Q665 469 665 482 L665 606 L607 605 L594 612 L589 622 L576 628 L571 647 L23 658 Q5 658 5 639 Z",
  "M1013 483 Q1013 469 1026 467 Q1330 441 1644 337 Q1662 330 1662 350 L1669 640 Q1669 659 1650 659 L1078 648 L1076 643 L1046 634 L1042 619 L1025 610 L1028 596 L1013 587 Z",
];

function Filmstrip({ board, background }: { board: React.RefObject<HTMLCanvasElement | null>; background: string }) {
  useEffect(() => {
    const canvas = board.current;
    if (!canvas) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const images = [background, ...filmPrints.map((id) => `/chapler-thumb-${id}.jpg`)].map(src => {
      const image = new Image();
      image.src = src;
      return image;
    });
    Promise.all(images.map(image => image.decode?.() ?? new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = reject;
    }))).then(() => {
      if (cancelled) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(images[0], 0, 0);
      // Repeat the first print at the end so a moving window can cross the seam.
      const strip = document.createElement("canvas");
      const pitch = 640;
      strip.width = pitch * (filmPrints.length + 1);
      strip.height = 360;
      const reel = strip.getContext("2d");
      if (!reel) return;
      reel.fillStyle = "#100e09";
      reel.fillRect(0, 0, strip.width, strip.height);
      [...images.slice(1), images[1]].forEach((art, i) => {
        reel.drawImage(art, i * pitch + 6, 0, pitch - 12, strip.height);
        reel.strokeStyle = "#edb452";
        reel.lineWidth = 2;
        reel.strokeRect(i * pitch + 6, 0, pitch - 12, strip.height);
      });
      const mask = new Path2D(filmWindows.join(" "));
      const period = pitch * filmPrints.length;
      // Exclude the hidden centre from the four-print loop, keeping both sides in sync.
      const columns: {x:number; top:number; height:number; source:number; width:number}[] = [];
      for (let x = 4; x < 1670; x += 2) {
        if (x >= 666 && x < 1012) continue;
        const u = (x + 1 - 837) / 832;
        const top = 470 - 152 * u * u;
        const bottom = 649 + 13 * u * u;
        const distance = (Math.abs(u) - .205) / .795;
        columns.push({
          x, top, height: bottom - top,
          source: pitch * (2 + Math.sign(u) * distance * (2.22 - .22 * distance)),
          width: pitch * (2.22 - .44 * distance) / (416 * .795),
        });
      }
      let revision = 0;
      function paint(offset: number) {
        if (!ctx || !canvas) return;
        ctx.save();
        ctx.clip(mask);
        for (const col of columns) {
          const start = (col.source + offset + period) % period;
          ctx.drawImage(strip, start, 0, col.width, strip.height,
            col.x, col.top, 2, col.height);
        }
        ctx.strokeStyle = "#edb452";
        ctx.lineWidth = 3;
        ctx.stroke(mask);
        ctx.restore();
        canvas.dataset.ready = String(++revision);
      }
      paint(0);
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      let visible = false, raf = 0, elapsed = 0, last = 0;
      function tick(now: number) {
        if (!last) last = now;
        if (now - last >= 1000 / 60 - 1) {
          elapsed += Math.min(now - last, 80);
          last = now;
          paint(elapsed * pitch / 4600);
        }
        raf = requestAnimationFrame(tick);
      }
      function sync() {
        cancelAnimationFrame(raf);
        last = 0;
        if (reduced.matches) paint(0);
        else if (visible) raf = requestAnimationFrame(tick);
      }
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(canvas);
      reduced.addEventListener("change", sync);
      stop = () => {
        observer.disconnect();
        reduced.removeEventListener("change", sync);
        cancelAnimationFrame(raf);
      };
    }).catch(error => console.error("Filmstrip artwork failed to load", error));
    return () => { cancelled = true; stop?.(); };
  }, [board, background]);
  return <canvas ref={board} width={1672} height={941} className="proj-reel-video"
    role="img" aria-label="Four Chapler film thumbnails on a cinematic filmstrip" />;
}

function PosterBoard({ board }: { board?: React.RefObject<HTMLCanvasElement | null> }) {
  const local = useRef<HTMLCanvasElement>(null);
  const ref = board ?? local;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let active = true;
    let timer: number | undefined;
    const images = ["design", ...prints, ...films].map(name => {
      const img = new Image();
      img.src = `/poster-${name}.webp`;
      return img;
    });
    Promise.all(images.map(img => img.decode())).then(() => {
      const [base, ...works] = images;
      if (!active) return;
      ctx.drawImage(base, 518, 0, 628, 941, 518, 0, 628, 941);
      const glow = ctx.createRadialGradient(510, 90, 0, 510, 90, 720);
      glow.addColorStop(0, "#704413");
      glow.addColorStop(1, "#151308");
      const shade = ctx.createLinearGradient(0, 525, 0, 734);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(1, "#151308");
      let index = 0;
      function drawPanel(image: HTMLImageElement, right: boolean) {
        if (!ctx) return;
        ctx.save();
        if (right) ctx.transform(-1, 0, 0, 1, 1672, 0);
        const width = right ? 526 : 518;
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, 941);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, 941);
        ctx.clip();
        // Match the inclined top and left edges of the original print.
        ctx.transform(1, -0.166, 0.105, 1, width - 500, 165);
        ctx.shadowColor = "#ffbc54";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#ffe2a0";
        ctx.fillRect(-2, -2, 504, 664);
        ctx.shadowBlur = 0;
        // Mirror the frame only, keeping the film titles readable.
        if (right) ctx.transform(-1, 0, 0, 1, 500, 0);
        ctx.drawImage(image, 0, 0, 500, 660);
        ctx.restore();
        ctx.fillStyle = shade;
        ctx.fillRect(0, 525, width, 416);
        ctx.restore();
      }
      function paint() {
        if (!canvas) return;
        const left = index % prints.length;
        const right = index % films.length;
        drawPanel(works[left], false);
        drawPanel(works[prints.length + right], true);
        canvas.dataset.print = prints[left] + "-" + films[right];
      }
      paint();
      timer = window.setInterval(() => {
        if (document.hidden || canvas.getBoundingClientRect().bottom <= 0 ||
            canvas.getBoundingClientRect().top >= window.innerHeight) return;
        index++;
        paint();
      }, 3500);
    }).catch(error => console.error("Could not load poster artwork", error));
    return () => { active = false; window.clearInterval(timer); };
  }, [ref]);
  return <canvas ref={ref} width={1672} height={941} role="img"
    aria-label="Lingesh between birthday posters and film posters for 96, Asuran, Vaaranam Aayiram and Iyarkai"
    className={board ? "proj-reel-video" : "proj-lightbox-video"}
    style={board ? { transform: `translateY(-${posterLift * 100}%)` } : { objectFit: "contain" }} />;
}

const VERTEX = `#version 300 es
precision highp float;

in vec2 a_uv;
uniform vec4 u_rect; // x, y (from top-left in px), w, h
uniform vec2 u_resolution;
uniform float u_bend;
uniform float u_strength;

out vec2 v_uv;

void main() {
  v_uv = a_uv;

  // Pixel position of vertex inside card
  float px = u_rect.x + a_uv.x * u_rect.z;
  float py = u_rect.y + a_uv.y * u_rect.w;

  // Convert to NDC [-1, 1] (top = +1, bottom = -1)
  vec2 ndc;
  ndc.x = (px / u_resolution.x) * 2.0 - 1.0;
  ndc.y = 1.0 - (py / u_resolution.y) * 2.0;

  // Concave cylindrical / roundy lens warp matching reference video
  float bx = (0.068 + u_bend * 0.055) * u_strength;
  float by = (0.048 + u_bend * 0.04) * u_strength;
  float nx = ndc.x * (1.0 + bx * (ndc.y * ndc.y));
  float ny = ndc.y * (1.0 + by * (ndc.x * ndc.x));

  gl_Position = vec4(nx, ny, 0.0, 1.0);
}
`;

const FRAGMENT = `#version 300 es
precision mediump float;

in vec2 v_uv;
uniform sampler2D u_tex;
uniform float u_cover;
uniform float u_lift;
uniform sampler2D u_left;
uniform sampler2D u_right;
uniform vec2 u_ready;

// Map each tapered gold frame in the original artwork to portrait UVs.
vec4 reel(vec4 base, sampler2D clip, vec2 p, float ready, bool right) {
  if (ready < 0.5) return base;
  float x = right ? 1573. - p.x : p.x - 262.;
  float y = p.y - 509.;
  float u = (x - 4.) / (278. + y * .028);
  float halfHeight = mix(292., 249., u);
  vec2 uv = vec2(u, .5 + y / (2. * halfHeight));
  vec2 d = abs(uv - .5) * vec2(278., 2. * halfHeight) - vec2(119., halfHeight - 20.);
  float edge = length(max(d, 0.));
  if (edge > 21.) return base;
  if (right) uv.x = 1. - uv.x;
  return mix(texture(clip, uv), base, smoothstep(19., 21., edge));
}

out vec4 outColor;

void main() {
  if (u_cover > 0.5) {
    // Match the SVG crop and footer without darkening the artwork twice.
    vec2 pixel = vec2(226., 108.) + v_uv * vec2(1378., 750.);
    outColor = texture(u_tex, pixel / vec2(1759., 894.));
    outColor = reel(outColor, u_left, pixel, u_ready.x, false);
    outColor = reel(outColor, u_right, pixel, u_ready.y, true);

    return;
  }
  vec4 color = texture(u_tex, v_uv + vec2(0., u_lift));
  // Smooth bottom vignette inside the bent mesh itself (v_uv.y = 1.0 at bottom)
  float scrim = smoothstep(0.45, 1.0, v_uv.y) * 0.56;
  vec3 shaded = mix(color.rgb, vec3(0.0), scrim);
  outColor = vec4(shaded, color.a);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function link(gl: WebGL2RenderingContext) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

function buildGrid(cols: number, rows: number) {
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let y = 0; y <= rows; y++) {
    const v = y / rows;
    for (let x = 0; x <= cols; x++) {
      uvs.push(x / cols, v);
    }
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = y * (cols + 1) + x;
      const b = a + 1;
      const c = a + (cols + 1);
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  return { uvs: new Float32Array(uvs), indices: new Uint16Array(idx) };
}

/**
 * Vertical reel of autoplaying project videos. On desktop each card is drawn
 * through a WebGL2 mesh that bends with scroll velocity (ported from the
 * reference); without WebGL2 or with reduced motion the plain video elements show.
 */
export function ProjectShowcase() {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const posterRef = useRef<HTMLCanvasElement>(null);
  const filmstripRef = useRef<HTMLCanvasElement>(null);
  const artwork = useRef<CoverFrame>(null);
  const previews = useRef<(HTMLVideoElement | null)[]>([]);
  const velocity = useRef(0);
  const [webgl, setWebgl] = useState(false);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [gallery, setGallery] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<(Pick<Project, "title" | "video"> & { portrait?: boolean }) | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useLenis((l) => {
    velocity.current = l?.velocity ?? 0;
  });

  useEffect(() => {
    if (!lightbox || lightbox === PROJECTS[2]) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  // Autoplay only what is near the viewport.
  useEffect(() => {
    if (mobile === null) return;
    const els = cards.current.filter(Boolean) as HTMLDivElement[];
    if (!els.length) return;
    videos.current.forEach((v) => {
      if (v) {
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
      }
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute("data-proj-idx"));
          if (idx === 0) {
            for (const clip of previews.current) {
              if (!clip) continue;
              if (entry.isIntersecting && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                clip.play().catch(() => {});
              } else clip.pause();
            }
            return;
          }
          const video = videos.current[idx];
          if (!video) return;
          if (entry.isIntersecting) {
            video.muted = true;
            video.defaultMuted = true;
            if (mobile && video.readyState === 0) video.load();
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { rootMargin: mobile ? "220px 0px" : "400px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [mobile]);

  // Share the curved reel across screen sizes, with native video as fallback.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const host = section.current;
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return;
    const program = link(gl);
    if (!program) return;
    const { uvs, indices } = buildGrid(24, 16);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(program, "a_uv");
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const uRect = gl.getUniformLocation(program, "u_rect");
    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uBend = gl.getUniformLocation(program, "u_bend");
    const uStrength = gl.getUniformLocation(program, "u_strength");
    const uTex = gl.getUniformLocation(program, "u_tex");
    const uCover = gl.getUniformLocation(program, "u_cover");
    const uLift = gl.getUniformLocation(program, "u_lift");

    const createTexture = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([10, 10, 10, 255]),
      );
      return tex;
    };
    const textures = PROJECTS.map(createTexture);
    const reels = [createTexture(), createTexture()];
    const times = [-1, -1];
    const uReady = gl.getUniformLocation(program, "u_ready");
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, "u_left"), 1);
    gl.uniform1i(gl.getUniformLocation(program, "u_right"), 2);
    reels.forEach((tex, index) => {
      gl.activeTexture(gl.TEXTURE1 + index);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    });
    gl.activeTexture(gl.TEXTURE0);


    let uploadedRevision = -1;
    let uploadedPrint: string | undefined;
    let uploadedFilmstrip: string | undefined;
    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);
    const fallback = () => {
      window.cancelAnimationFrame(raf);
      setWebgl(false);
    };
    canvas.addEventListener("webglcontextlost", fallback);
    setWebgl(true);

    let bend = 0;
    let raf = 0;
    const draw = () => {
      raf = window.requestAnimationFrame(draw);
      const hostRect = host.getBoundingClientRect();
      if (hostRect.bottom < -100 || hostRect.top > height + 100) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
      const target = Math.min(0.045 * Math.abs(velocity.current), 1);
      bend += (target - bend) * 0.12;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uBend, bend);
      gl.uniform1f(uStrength, 1);
      gl.uniform1i(uTex, 0);
      for (let i = 0; i < PROJECTS.length; i++) {
        const card = cards.current[i];
        const video = videos.current[i];
        if (!card) continue;
        const r = card.getBoundingClientRect();
        if (r.bottom < -150 || r.top > height + 150) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        if (i === 0) {
          previews.current.forEach((clip, index) => {
            if (!clip || clip.readyState < 2 || times[index] === clip.currentTime) return;
            gl.activeTexture(gl.TEXTURE1 + index);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, clip);
            times[index] = clip.currentTime;
          });
          gl.activeTexture(gl.TEXTURE0);
          gl.uniform2f(uReady, Number(times[0] >= 0), Number(times[1] >= 0));
          const cover = artwork.current;
          if (!cover) continue;
          if (uploadedRevision !== cover.revision) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cover.canvas);
            uploadedRevision = cover.revision;
            card.classList.add("is-textured");
          }
        } else if (i === 1) {
          const poster = posterRef.current;
          if (!poster?.dataset.print) continue;
          if (uploadedPrint !== poster.dataset.print) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
            uploadedPrint = poster.dataset.print;
            card.classList.add("is-textured");
          }
        } else if (i === 2) {
          const image = filmstripRef.current;
          if (!image?.dataset.ready) continue;
          if (uploadedFilmstrip !== image.dataset.ready) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            uploadedFilmstrip = image.dataset.ready;
            card.classList.add("is-textured");
          }
        } else {
          if (!video || video.readyState < 2) continue;
          if (!video.paused || !card.classList.contains("is-textured")) {  
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
            card.classList.add("is-textured");  
          }
        }
        gl.uniform4f(uRect, r.left, r.top, r.width, r.height);
        gl.uniform1f(uCover, i === 0 ? 1 : 0);
        gl.uniform1f(uLift, i === 1 ? posterLift : 0);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
    };
    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", fallback);
      window.removeEventListener("resize", resize);
      [...textures, ...reels].forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      setWebgl(false);
    };
  }, []);

  return (
    <section
      ref={section}
      className={`proj-showcase-section${webgl ? " is-webgl" : ""}`}
      aria-label="Project Showcase"
    >
      <h2 className="sr-only">Selected Projects</h2>
      <canvas ref={canvasRef} className="proj-webgl-canvas" aria-hidden="true" />
      <div className="proj-reel-track">
        {PROJECTS.map((project, i) => (
          <article key={project.id} className="proj-reel-item">
            {i === 0 && <CardGreeting />}
            <div
              ref={(el) => {
                cards.current[i] = el;
              }}
              data-proj-idx={i}
              className="proj-reel-card"
            >
              {i === 0 ? <ShowreelCover artwork={artwork} previews={previews} open={setGallery} /> : <>
              {i === 1 ? (
                <PosterBoard board={posterRef} />
              ) : i === 2 ? (
                <Filmstrip board={filmstripRef} background={project.poster} />
              ) : <video
                ref={(el) => {
                  videos.current[i] = el;
                }}
                className="proj-reel-video"
                src={mobile === null ? undefined : project.video}
                poster={project.poster}
                muted
                loop
                playsInline
                preload={mobile && i < 2 ? "auto" : "metadata"}
              />}
              <div className="proj-reel-scrim" aria-hidden="true" />
              </>}
              <div className="proj-reel-overlay">
                <h3 className={i === 0 || i === 2 ? "sr-only" : "proj-reel-title"}>{project.title}</h3>
                {project.href ? (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="proj-reel-cta"
                  >
                    <span>VIEW PROJECT</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <button type="button" className="proj-reel-cta" onClick={() => i === 0 ? setGallery(0) : setLightbox(project)}>
                    <span>VIEW PROJECT</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {gallery !== null && <AiGallery initial={gallery} close={() => setGallery(null)} />}
      {lightbox === PROJECTS[2] ? <ThumbnailGallery close={() => setLightbox(null)} /> :
      lightbox === PROJECTS[1] ? <PosterGallery close={() => setLightbox(null)} /> : lightbox && (
        <div
          className="proj-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-dialog-title"
          onClick={() => setLightbox(null)}
        >
          <div className="proj-lightbox-inner" data-portrait={lightbox.portrait} onClick={(e) => e.stopPropagation()}>
            <div className="proj-lightbox-bar">
              <span id="project-dialog-title" className="proj-lightbox-title">{lightbox.title}</span>
              <button type="button" className="proj-lightbox-close" onClick={() => setLightbox(null)}>
                Close ×
              </button>
            </div>
            <video
              className="proj-lightbox-video"
              src={lightbox.video}
              autoPlay
              muted={!lightbox.portrait}
              loop
              playsInline
              controls
            />
          </div>
        </div>
      )}
    </section>
  );
}
