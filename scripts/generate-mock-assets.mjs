#!/usr/bin/env node
/**
 * Generates clearly-labelled grayscale MOCK media for the Lingesh portfolio.
 *
 * Everything is drawn in-process (tiny bitmap font + procedural gradients)
 * and encoded with ffmpeg so the repo does not need ImageMagick, Pillow,
 * drawtext-enabled ffmpeg, or any network access. Re-run any time with:
 *
 *   npm run generate:assets
 *
 * Real assets later simply overwrite the files in public/ (same paths) or
 * point src/data/* at new files.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");

// ---------------------------------------------------------------------------
// Tiny 5x7 bitmap font (uppercase + digits + a few symbols)
// ---------------------------------------------------------------------------
const GLYPHS = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10011", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

const GLYPH_W = 5;
const GLYPH_H = 7;

function textWidth(text, scale) {
  return text.length * (GLYPH_W + 1) * scale - scale;
}

/** Blend text into a Float32 buffer (values 0..255). */
function drawText(buf, w, h, text, x, y, scale, value, alpha = 1) {
  let cursor = x;
  for (const raw of text.toUpperCase()) {
    const glyph = GLYPHS[raw] ?? GLYPHS[" "];
    for (let row = 0; row < GLYPH_H; row++) {
      for (let col = 0; col < GLYPH_W; col++) {
        if (glyph[row][col] !== "1") continue;
        const x0 = Math.round(cursor + col * scale);
        const y0 = Math.round(y + row * scale);
        const x1 = Math.min(w, x0 + scale);
        const y1 = Math.min(h, y0 + scale);
        for (let py = Math.max(0, y0); py < y1; py++) {
          for (let px = Math.max(0, x0); px < x1; px++) {
            const i = py * w + px;
            buf[i] = buf[i] * (1 - alpha) + value * alpha;
          }
        }
      }
    }
    cursor += (GLYPH_W + 1) * scale;
  }
}

function drawTextCentered(buf, w, h, text, y, scale, value, alpha = 1) {
  const tw = textWidth(text, scale);
  drawText(buf, w, h, text, Math.round((w - tw) / 2), y, scale, value, alpha);
}

function drawBox(buf, w, h, x, y, bw, bh, value, alpha = 1) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(w, Math.ceil(x + bw));
  const y1 = Math.min(h, Math.ceil(y + bh));
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const i = py * w + px;
      buf[i] = buf[i] * (1 - alpha) + value * alpha;
    }
  }
}

function drawRing(buf, w, h, cx, cy, radius, thickness, value, alpha = 1) {
  const inner = radius - thickness;
  const outer = radius + thickness;
  const yStart = Math.max(0, Math.floor(cy - outer));
  const yEnd = Math.min(h - 1, Math.ceil(cy + outer));
  const xStart = Math.max(0, Math.floor(cx - outer));
  const xEnd = Math.min(w - 1, Math.ceil(cx + outer));
  for (let py = yStart; py <= yEnd; py++) {
    for (let px = xStart; px <= xEnd; px++) {
      const dx = px - cx;
      const dy = py - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= inner && d <= outer) {
        const i = py * w + px;
        buf[i] = buf[i] * (1 - alpha) + value * alpha;
      }
    }
  }
}

// Deterministic PRNG (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Procedural grayscale scenes
// ---------------------------------------------------------------------------
function renderScene(w, h, { kind, seed, t = 0, index = 1, title = "" }) {
  const rand = rng(seed * 7919 + 13);
  const buf = new Float32Array(w * h);
  const dark = seed % 2 === 0;
  const lo = dark ? 16 : 118;
  const hi = dark ? 122 : 214;
  const sweep = kind === "video" ? Math.sin(t * 1.1 + seed) * 0.12 : 0;
  const cx = w * (0.3 + rand() * 0.4);
  const cy = h * (0.32 + rand() * 0.36);
  const minDim = Math.min(w, h);
  const radius = minDim * (0.28 + rand() * 0.14);
  const tilt = rand() * Math.PI;

  // Background: diagonal gradient + soft vignette + animated light sweep.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      const g = u * 0.55 + v * 0.45;
      const dx = u - 0.5;
      const dy = v - 0.5;
      const vignette = 1 - 0.42 * Math.min(1, dx * dx + dy * dy * 1.4);
      const wave =
        kind === "video"
          ? (0.5 + 0.5 * Math.sin((u * 1.6 + v * 1.1 + t * 0.45 + seed) * Math.PI)) *
            22
          : 0;
      const value = (lo + (hi - lo) * g + wave) * vignette + sweep * 90;
      buf[y * w + x] = Math.max(0, Math.min(255, value));
    }
  }

  // Editorial geometry: one large ring + one diagonal hatched band.
  if (kind === "portrait") {
    // Stylised head-and-shoulders silhouette (clearly not a real person).
    const bgLight = 150 + (rand() * 20 - 10);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const dx = u - 0.5;
        const dy = v - 0.44;
        const head = Math.sqrt(dx * dx * 1.15 + dy * dy * 1.35) < 0.23;
        const neck = Math.abs(dx) < 0.09 && v > 0.6 && v < 0.78;
        const shoulders =
          ((u - 0.5) / 0.42) ** 2 + ((v - 0.98) / 0.34) ** 2 < 1;
        const i = y * w + x;
        const grain = Math.sin((x * 0.7 + y * 0.9) * 0.9) * 5;
        if (head || neck || shoulders) {
          buf[i] = 34 + grain + (v < 0.35 ? 18 : 0);
        } else {
          buf[i] = bgLight - 46 * (dx * dx + (v - 0.5) ** 2) + grain;
        }
      }
    }
    // Halftone dots over the face for a print-like texture.
    for (let y = 0; y < h; y += 6) {
      for (let x = (y / 6) % 2 === 0 ? 0 : 3; x < w; x += 6) {
        const dx = x / w - 0.5;
        const dy = y / h - 0.44;
        if (Math.sqrt(dx * dx * 1.15 + dy * dy * 1.35) < 0.22) {
          drawBox(buf, w, h, x, y, 2, 2, 150, 0.18);
        }
      }
    }
  } else {
    drawRing(buf, w, h, cx, cy, radius, minDim * 0.028, dark ? 215 : 24, 0.55);
    // Diagonal hatched band
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = (x - w * 0.5) * Math.cos(tilt) + (y - h * 0.5) * Math.sin(tilt);
        if (Math.abs(d) < minDim * 0.07) {
          const i = y * w + x;
          buf[i] = buf[i] * 0.72 + (dark ? 200 : 30) * 0.28;
        }
      }
    }
    // Fine diagonal hatch lines, print texture
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if ((x + y * 2) % 9 === 0) {
          const i = y * w + x;
          buf[i] = buf[i] * 0.93 + (dark ? 255 : 0) * 0.07;
        }
      }
    }
  }

  // Frame / crop marks
  const inset = Math.round(minDim * 0.045);
  const mark = Math.round(minDim * 0.035);
  const markColor = dark ? 235 : 15;
  // corner ticks
  drawBox(buf, w, h, inset, inset, mark, 3, markColor, 0.9);
  drawBox(buf, w, h, inset, inset, 3, mark, markColor, 0.9);
  drawBox(buf, w, h, w - inset - mark, inset, mark, 3, markColor, 0.9);
  drawBox(buf, w, h, w - inset - 3, inset, 3, mark, markColor, 0.9);
  drawBox(buf, w, h, inset, h - inset - 3, mark, 3, markColor, 0.9);
  drawBox(buf, w, h, inset, h - inset - mark, 3, mark, markColor, 0.9);
  drawBox(buf, w, h, w - inset - mark, h - inset - 3, mark, 3, markColor, 0.9);
  drawBox(buf, w, h, w - inset - 3, h - inset - mark, 3, mark, markColor, 0.9);

  // Watermark + labels (sizes chosen so every line fits inside the frame)
  const pad = inset + Math.round(minDim * 0.035);
  const footer = "LINGESH PORTFOLIO - PLACEHOLDER";
  const small = Math.max(
    1,
    Math.min(Math.floor(minDim / 130), Math.floor((w - pad * 2) / (6 * footer.length))),
  );
  const bigScale = Math.max(
    2,
    Math.min(Math.floor(minDim / 46), Math.floor((w - pad * 2) / (6 * 4))),
  );
  const mockColor = dark ? 240 : 12;
  drawTextCentered(
    buf,
    w,
    h,
    "MOCK",
    pad + 7 * small + small * 3,
    bigScale,
    mockColor,
    0.5,
  );
  // watermark plate across the center
  const bandH = Math.round(minDim * 0.18);
  drawBox(buf, w, h, 0, Math.round(h / 2 - bandH / 2), w, bandH, dark ? 10 : 235, 0.72);
  drawTextCentered(
    buf,
    w,
    h,
    "MOCK",
    Math.round(h / 2 - (7 * bigScale) / 2 + bigScale),
    bigScale,
    dark ? 235 : 12,
    0.95,
  );

  // Top labels
  drawText(
    buf,
    w,
    h,
    kind === "video" ? `PROJECT ${String(index).padStart(2, "0")}` : `MOCK ${String(index).padStart(2, "0")}`,
    pad,
    pad,
    small,
    markColor,
    0.95,
  );
  drawText(
    buf,
    w,
    h,
    footer,
    pad,
    h - pad - 7 * small,
    small,
    markColor,
    0.8,
  );
  if (title) {
    const titleScale = Math.max(1, Math.floor(minDim / 110));
    const tw = textWidth(title, titleScale);
    drawText(
      buf,
      w,
      h,
      title,
      Math.round((w - tw) / 2),
      Math.round(h * 0.8),
      titleScale,
      markColor,
      0.9,
    );
  }
  // top-right index
  const idxLabel = `${String(index).padStart(2, "0")} / 08`;
  const iw = textWidth(idxLabel, small);
  drawText(buf, w, h, idxLabel, w - pad - iw, pad, small, markColor, 0.95);

  // Quantise
  const out = new Uint8Array(w * h);
  for (let i = 0; i < buf.length; i++) {
    out[i] = Math.max(0, Math.min(255, Math.round(buf[i])));
  }
  return Buffer.from(out);
}

// ---------------------------------------------------------------------------
// ffmpeg helpers
// ---------------------------------------------------------------------------
function run(cmd, args, input) {
  const res = spawnSync(cmd, args, {
    input,
    stdio: input ? ["pipe", "ignore", "pipe"] : ["ignore", "ignore", "pipe"],
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(
      `${cmd} failed (${res.status}): ${res.stderr?.toString().slice(-600)}`,
    );
  }
}

function requireTool(cmd, args = ["-version"]) {
  const res = spawnSync(cmd, args, { stdio: "ignore" });
  if (res.error || res.status !== 0) {
    throw new Error(`Required tool "${cmd}" is not available on PATH.`);
  }
}

function encodeVideo(outPath, w, h, frames) {
  mkdirSync(path.dirname(outPath), { recursive: true });
  const input = Buffer.concat(frames);
  run(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "gray",
      "-s",
      `${w}x${h}`,
      "-r",
      "24",
      "-i",
      "pipe:0",
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "28",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      outPath,
    ],
    input,
  );
}

function encodeStill(outPath, w, h, frame, extraArgs = []) {
  mkdirSync(path.dirname(outPath), { recursive: true });
  run(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "gray",
      "-s",
      `${w}x${h}`,
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      ...extraArgs,
      outPath,
    ],
    frame,
  );
}

function encodeWebp(outPath, w, h, frame) {
  mkdirSync(path.dirname(outPath), { recursive: true });
  const tmpPng = path.join(os.tmpdir(), `lingesh-mock-${process.pid}.png`);
  encodeStill(tmpPng, w, h, frame);
  const cwebp = spawnSync("cwebp", ["-quiet", "-q", "82", tmpPng, "-o", outPath], {
    stdio: "ignore",
  });
  if (cwebp.error || cwebp.status !== 0) {
    const sips = spawnSync("sips", ["-s", "format", "webp", tmpPng, "--out", outPath], {
      stdio: "ignore",
    });
    if (sips.error || sips.status !== 0) {
      unlinkSync(tmpPng);
      throw new Error("Could not encode WebP (need cwebp or a WebP-capable sips).");
    }
  }
  unlinkSync(tmpPng);
}

// ---------------------------------------------------------------------------
// Outputs
// ---------------------------------------------------------------------------
const FPS = 24;
const DURATION = 3;

function generateProjects() {
  for (let n = 1; n <= 8; n++) {
    const scenes = [
      { w: 480, h: 270, dir: "opt", suffix: "" },
      { w: 270, h: 480, dir: "mobile", suffix: "" },
    ];
    for (const scene of scenes) {
      const frames = [];
      for (let f = 0; f < FPS * DURATION; f++) {
        frames.push(
          renderScene(scene.w, scene.h, {
            kind: "video",
            seed: n,
            t: f / FPS,
            index: n,
            title: "MOCK PROJECT",
          }),
        );
      }
      encodeVideo(
        path.join(PUBLIC, "videos", scene.dir, `proj-${n}.mp4`),
        scene.w,
        scene.h,
        frames,
      );
    }
    // Poster extracted from the desktop video at 1s.
    const posterPath = path.join(PUBLIC, "videos", "posters", `proj-${n}.jpg`);
    mkdirSync(path.dirname(posterPath), { recursive: true });
    run("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-ss",
      "1",
      "-i",
      path.join(PUBLIC, "videos", "opt", `proj-${n}.mp4`),
      "-frames:v",
      "1",
      "-q:v",
      "4",
      posterPath,
    ]);
  }
}

function generateImages() {
  encodeWebp(
    path.join(PUBLIC, "images", "portrait.webp"),
    800,
    900,
    renderScene(800, 900, {
      kind: "portrait",
      seed: 42,
      index: 1,
      title: "MOCK PORTRAIT",
    }),
  );

  for (let n = 1; n <= 3; n++) {
    encodeStill(
      path.join(PUBLIC, "images", `about-${n}.jpg`),
      800,
      600,
      renderScene(800, 600, {
        kind: "about",
        seed: 100 + n,
        index: n,
        title: `ABOUT IMAGE 0${n}`,
      }),
      ["-q:v", "4"],
    );
  }

  const services = [
    ["service-web-dev.jpg", 200, "WEB DEVELOPMENT"],
    ["service-full-stack.jpg", 201, "FULL-STACK"],
    ["service-ui-redesign.jpg", 202, "UI REDESIGN"],
    ["service-dashboard.jpg", 203, "DASHBOARD"],
  ];
  services.forEach(([file, seed, title], i) => {
    encodeStill(
      path.join(PUBLIC, "images", file),
      800,
      600,
      renderScene(800, 600, {
        kind: "service",
        seed,
        index: i + 1,
        title,
      }),
      ["-q:v", "4"],
    );
  });

  encodeStill(
    path.join(PUBLIC, "images", "showcase.jpg"),
    1200,
    675,
    renderScene(1200, 675, {
      kind: "showcase",
      seed: 300,
      index: 8,
      title: "MOCK SHOWCASE",
    }),
    ["-q:v", "4"],
  );
}

function generateIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Lingesh monogram">
  <rect width="64" height="64" rx="14" fill="#0b0b0b"/>
  <path d="M19 13h11v27h17v11H19z" fill="#d6d6d4"/>
</svg>
`;
  writeFileSync(path.join(PUBLIC, "icon.svg"), svg);
}

function main() {
  requireTool("ffmpeg");
  if (!existsSync(PUBLIC)) mkdirSync(PUBLIC, { recursive: true });
  const started = Date.now();
  console.log("Generating mock project videos + posters...");
  generateProjects();
  console.log("Generating mock images...");
  generateImages();
  console.log("Writing icon.svg...");
  generateIcon();
  console.log(`Done in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
}

main();
