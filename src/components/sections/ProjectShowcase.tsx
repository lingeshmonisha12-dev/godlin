"use client";

import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { PROJECTS } from "@/data/projects";
import type { Project } from "@/data/types";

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
uniform float u_alpha;

out vec4 outColor;

void main() {
  vec4 color = texture(u_tex, v_uv);
  // Smooth bottom vignette inside the bent mesh itself (v_uv.y = 1.0 at bottom)
  float scrim = smoothstep(0.45, 1.0, v_uv.y) * 0.56;
  vec3 shaded = mix(color.rgb, vec3(0.0), scrim);
  outColor = vec4(shaded, color.a * u_alpha);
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
 * reference); on mobile / reduced motion the plain video elements show.
 */
export function ProjectShowcase() {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const velocity = useRef(0);
  const [webgl, setWebgl] = useState(false);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [lightbox, setLightbox] = useState<Project | null>(null);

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
    if (!lightbox) return;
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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        cards.current.filter(Boolean).forEach((el) => {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0.72 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: "power2.out",
              force3D: true,
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  // WebGL renderer
  useEffect(() => {
    if (
      window.innerWidth < 768 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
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
    const uAlpha = gl.getUniformLocation(program, "u_alpha");

    const textures = PROJECTS.map(() => {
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
    });

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);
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
      gl.uniform1f(uStrength, width < 768 ? 0.65 : 1);
      gl.uniform1i(uTex, 0);
      for (let i = 0; i < PROJECTS.length; i++) {
        const card = cards.current[i];
        const video = videos.current[i];
        if (!card || !video) continue;
        const r = card.getBoundingClientRect();
        if (r.bottom < -150 || r.top > height + 150) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        if (video.readyState >= 2) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        }
        gl.uniform4f(uRect, r.left, r.top, r.width, r.height);
        gl.uniform1f(uAlpha, 1);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
    };
    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      textures.forEach((t) => gl.deleteTexture(t));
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
            <div
              ref={(el) => {
                cards.current[i] = el;
              }}
              data-proj-idx={i}
              className="proj-reel-card"
            >
              <video
                ref={(el) => {
                  videos.current[i] = el;
                }}
                className="proj-reel-video"
                src={mobile === null ? undefined : mobile ? project.mobileVideo : project.video}
                poster={project.poster}
                muted
                loop
                playsInline
                preload={mobile && i < 2 ? "auto" : "metadata"}
              />
              <div className="proj-reel-scrim" aria-hidden="true" />
              <div className="proj-reel-overlay">
                <h3 className="proj-reel-title">{project.title}</h3>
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
                  <button type="button" className="proj-reel-cta" onClick={() => setLightbox(project)}>
                    <span>VIEW PROJECT</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {lightbox && (
        <div
          className="proj-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div className="proj-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="proj-lightbox-bar">
              <span className="proj-lightbox-title">{lightbox.title}</span>
              <button type="button" className="proj-lightbox-close" onClick={() => setLightbox(null)}>
                Close ×
              </button>
            </div>
            <video
              className="proj-lightbox-video"
              src={lightbox.video}
              autoPlay
              muted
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
