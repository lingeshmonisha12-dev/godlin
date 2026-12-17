# Lingesh Portfolio — Design

Date: 2026-12-17
Status: Draft for approval

## Intent and why

Build a personal portfolio site for **Lingesh** whose look, motion language, and section structure are modeled on the reference site `https://jishnu-mondal.web.app/` (a monochrome, editorial, scroll-driven Next.js portfolio). The site must ship now with **mock content and mock assets** so the whole experience can be reviewed, while keeping every content and asset swap for real data (planned for the next day) to data-file and file-replacement edits — no component rewrites.

Reference analysis (from the reverse-engineering pass, 2026-12-17): Next.js 15.5.29 App Router static export, React 19.2.0, GSAP 3.15.1 (ScrollTrigger, ScrollSmoother, Observer, Flip, @gsap/react), Lenis smooth scroll, local next/font (Anton, Archivo 900, Inter, Newsreader), 2D canvas particle portrait, WebGL2 bent-video project reel, SVG eye preloader, expandable service overlays, a fake client-side-only contact form, Firebase Hosting.

## Goals

- Faithful recreation of the reference's **look and motion language**: monochrome editorial typography, oversized display wordmark, sticky/fixed top nav, scroll-pinned horizontal project reel with video cards and lightbox, about manifesto with scroll reveals, 4-card services section with expanding detail overlays, editorial contact section, large-type footer.
- **Data-driven content**: every visible string (section headings, kickers, captions, service summaries/details/capabilities, quote blocks, footer columns/tagline/copyright, preloader label, 404 text, counter total, roman numerals) lives in typed modules under `src/data/` or is derived from those arrays; components render from data and adapt to array lengths (project counter `01 — NN` from `projects.length`, service tabs from `services.length`). All media live under `public/` using the reference's path conventions. Real data can be dropped in without editing components. Mock counts are 8 projects / 4 services / 3 about images.
- **Mock assets generated locally**: clearly-labelled grayscale placeholder videos (desktop + mobile), posters, portrait, about images, service images, showcase image, favicon. No copyrighted reference assets copied.
- **Working, honest contact form**: provider-agnostic JSON POST driven by `NEXT_PUBLIC_CONTACT_ENDPOINT`; when unset, the form renders an explicit unconfigured state with a direct contact hint instead of faking success. Honeypot spam field, loading/success/error states.
- **Responsive** from ~360px to desktop, with mobile-specific layout simplifications and separate mobile video sources.
- **Accessible & reduced-motion aware**: semantic landmarks, labels, focus styling, keyboard-operable lightbox/overlay (Escape closes, focus returns), all decorative motion gated behind `prefers-reduced-motion: no-preference`.
- **Static export** (`output: "export"`) deployable to Firebase Hosting (config included) or any static host; clean `npm run build`, typecheck and lint.
- **SEO**: Next metadata API (title, description, keywords, canonical, OpenGraph, Twitter card), JSON-LD `Person`, generated `robots.txt` and `sitemap.xml`, custom favicon.

## Non-goals

- No CMS, admin UI, database, or own backend API.
- No analytics, tracking, or third-party runtime scripts.
- No real content, brand copy, or real project URLs yet (mock only; real data arrives later).
- No multi-page routing beyond the single landing page and Next's 404.
- No WebGL bent-video mesh (see decisions) and no copied reference media/text/identity.

## Anti-goals

- Do not ship any of the reference's personal content: name "Jishnu Mondal", handles (`@echo__builds`, `@Jishn8m`, `Jishnu09-siuu`), project links, bio facts, Google verification token, or its assets.
- Do not ship a contact form that silently pretends to send.
- Do not leave broken image/video references; every mock asset must exist and load.
- Do not make real content swaps require touching TSX components.

## Constraints

- Workspace: `/Users/abcom/Developer/lingesh-portfolio` (currently empty, not a git repo; init git during build).
- Node 24.17, npm 11.13 available. `ffmpeg` available for generating mock media. No ImageMagick/Pillow — generate raster assets via ffmpeg or Node.
- Stack (chosen by partner): **Next.js 15 App Router static export + Tailwind CSS v4 + GSAP 3.15 + Lenis**, plus React 19 and TypeScript.
- Fonts: vendor the four SIL OFL fonts locally (Anton, Archivo 900, Inter, Newsreader) via `next/font/local`; no runtime Google Fonts requests.
- Adding the project later must not require backend infrastructure beyond setting one env var for the form endpoint.

## Approaches considered

1. **Next.js 15 static export + Tailwind CSS v4 + GSAP 3.15 + Lenis** — chosen. Matches the reference stack so motion patterns, local fonts, metadata, static export, and Firebase headers translate directly; content is separated into typed data files. Trade-off: larger client JS than a minimal static site, inherent to the motion-heavy experience.
2. **Astro + React islands + GSAP + Lenis** — least JS shipped, but almost every section is an interactive motion island anyway, so Astro adds complexity for little gain and makes single-page scroll choreography more awkward. Rejected.
3. **Vite + React SPA + Tailwind + GSAP + Lenis** — simplest dev setup, but loses Next's static HTML for SEO/metadata conventions that the reference already demonstrates. Rejected.

## Decisions

### Project layout

```
lingesh-portfolio/
  docs/superpowers/specs/2026-12-17-lingesh-portfolio-design.md
  public/
    images/           # portrait.webp, about-1..3.jpg, service-*.jpg, showcase.jpg
    videos/opt/proj-1..8.mp4
    videos/mobile/proj-1..8.mp4
    videos/posters/proj-1..8.jpg
    icon.svg
  scripts/generate-mock-assets.mjs   # reproducible mock-asset generator (ffmpeg)
  src/
    app/
      layout.tsx      # fonts, metadata, JSON-LD, SmoothScrollProvider, SiteNav
      page.tsx        # composes Hero, ProjectShowcase, About, Services, Contact, Footer
      not-found.tsx
      globals.css     # Tailwind v4 import + @theme design tokens + base/keyframes
      robots.ts
      sitemap.ts
    components/
      layout/ SiteNav.tsx, Footer.tsx, SmoothScrollProvider.tsx, EyePreloader.tsx
      sections/ Hero.tsx, ProjectShowcase.tsx, About.tsx, Services.tsx, Contact.tsx
      ui/ PortraitParticles.tsx, ProjectLightbox.tsx, ServiceOverlay.tsx
    data/
      types.ts, site.ts, projects.ts, services.ts, about.ts, navigation.ts
  next.config.ts      # output: "export", images.unoptimized
  postcss.config.mjs, tsconfig.json, eslint config
  firebase.json       # static hosting: public "out", cleanUrls, headers
  .env.example
  README.md
```

### Data model (mock values now, real values later)

- `site.ts`: `name` ("Lingesh"), `title`, `description`, `keywords`, `canonicalUrl` (placeholder `https://lingesh.web.app`), `wordmark` ("LINGESH"), `hero` copy, `contactEmail` placeholder, `socials[]` (label, handle, href), SEO/OG fields.
- `projects.ts`: 8 entries `{ id, title, video, mobileVideo, poster, href: string | null }`. Mock titles like "PROJECT 01"…"PROJECT 08"; `href: null` hides the "View Project" action in the lightbox until real links exist.
- `services.ts`: 4 entries `{ id, title, roman, summary, intro, details, capabilities[5], image, imageAlt, label, tagline }`.
- `about.ts`: `{ label, manifestoLines[], images[3] {src, alt}, bioParagraph (with optional inline links), socials }`.
- `navigation.ts`: nav/footer column links (anchors to `#projects`, `#about`, `#services`, `#contact`).

### Sections and motion (GSAP + Lenis)

- **SmoothScrollProvider**: Lenis (`lerp: 0.1`, `smoothWheel`, `anchors: true`, `autoRaf: false`) driven by GSAP ticker (`ticker.add`, `lagSmoothing(0)`), `lenis.on('scroll', ScrollTrigger.update)`; disabled under reduced motion.
- **SiteNav**: fixed top-right text social links; data from `site.socials`; safe `rel="noopener noreferrer"`.
- **EyePreloader**: simplified SVG eye-mascot overlay ("Loading" label) that opens/closes and unmounts on load; skipped under reduced motion.
- **Hero**: oversized `site.wordmark` display letters (fit to viewport; 7-letter "LINGESH" scales via CSS/clamp), skewed monochrome portrait card with `PortraitParticles` (2D canvas pixel-sampling + pointer repulsion, 542×535 logical space, capped DPR 2, disabled under reduced motion and on mobile where a plain image is shown), caption "Scroll to explore the frames", index counter "01 — 06".
- **ProjectShowcase**: pinned horizontal video-card reel on desktop (`ScrollTrigger` pin + horizontal translate, scrub), native horizontal scroll-snap reel on mobile/reduced motion; cards are monochrome video (muted, loop, playsInline, preload metadata) with poster and title overlay; IntersectionObserver plays visible card and pauses others; click opens `ProjectLightbox` (dialog with video, title, optional "VIEW PROJECT" link, close button, Escape, backdrop click, scroll lock, focus return).
- **About**: header rule + label, three image blocks, word/line-level manifesto reveal with `ScrollTrigger` scrub, bio paragraph containing inline link spans, experience/focus aside.
- **Services**: top quote + two support blocks; 4 numbered cards; "Read more" opens `ServiceOverlay` (fullscreen overlay with roman tabs I–IV to switch services, intro, details, capabilities list, visual, close button); GSAP entrance; Escape/backdrop close; scroll lock; focus return.
- **Contact**: full-bleed editorial showcase image with big display heading and kicker; form (NAME, EMAIL with email validation, MESSAGE textarea, max lengths matching reference: 100/150/2000, honeypot hidden field) posting JSON to `NEXT_PUBLIC_CONTACT_ENDPOINT`. States: unconfigured (submit disabled + clear notice + mailto/contact hint), submitting, success (with reset "send another message"), error (retry). Social links row.
- **Footer**: wordmark tagline, contact pill, three columns (services/explore/socials with inline SVG icons), large animated footer wordmark, copyright.
- All GSAP work uses `useGSAP` scoped to component refs with cleanup; animation setup gated on `(prefers-reduced-motion: no-preference)`; layout-critical content always readable without JS.

### Styling

- Tailwind CSS v4 via `@tailwindcss/postcss`, `@import "tailwindcss"` and `@theme` tokens (ink/paper monochrome palette, font families wired to the next/font CSS variables, display sizes, easing).
- Small CSS layer for complex pieces Tailwind doesn't express cleanly (marquee/keyframes, text-stroke wordmark, scrollbar hiding).

### Mock assets

- `scripts/generate-mock-assets.mjs` (Node + `ffmpeg`): generates 8 grayscale gradient/type MP4s (desktop 16:9, mobile 9:16, a few seconds, small), matching posters extracted from them, a monochrome portrait WebP, 3 about JPGs, 4 service JPGs, a showcase JPG, all watermarked "MOCK". Generated files are committed to `public/` so builds do not depend on running the script; the script documents how they were made and lets us regenerate.
- Real assets later simply overwrite files at the same paths (or change paths in `src/data/*`).

### Contact form backend

- **Fidelity bar**: side-by-side visual closeness to the reference's major sections and motion feel (timings/easings approximated by eye, preloader and hover/pinned states present), not pixel-level image diffing. Capture live reference screenshots into a temporary working folder during the build for visual calibration (not committed).
- **Contact form backend**: POST `application/json` `{ name, email, message, _gotcha }` plus optional `access_key` field when `NEXT_PUBLIC_CONTACT_ACCESS_KEY` is set (covers Formspree and Web3Forms) to `process.env.NEXT_PUBLIC_CONTACT_ENDPOINT`. Success = HTTP 2xx **and** response body is not JSON with `success === false` (or `error` truthy); otherwise error state. `_gotcha` non-empty → drop silently client-side. With static export, changing the env var requires a rebuild — documented in README.
- When env var is missing/empty: render inputs still, but submit disabled and a visible notice ("Contact form isn't connected yet — email <contactEmail> or reach out on socials"), no fake "sent" state.
- `.env.example` documents `NEXT_PUBLIC_CONTACT_ENDPOINT`, `NEXT_PUBLIC_CONTACT_ACCESS_KEY`, `NEXT_PUBLIC_SITE_URL`; README explains enabling with Formspree or Web3Forms.
- **Deployment scope**: deliver `out/` plus `firebase.json`/`.firebaserc` placeholder; no live deploy in this build (no Firebase project ID or credentials supplied yet). Canonical/OG/sitemap/robots URLs come from `NEXT_PUBLIC_SITE_URL` with fallback `https://lingesh.web.app`.
- **Performance/accessibility defaults**: lazy-load offscreen media (`preload="metadata"`/`none`, IntersectionObserver video play), `next/image` with `unoptimized` for static export, labeled controls, visible focus, WCAG-minded contrast on the monochrome palette, and no console errors; no formal Lighthouse score gate.
- **Browser support**: current evergreen desktop/mobile browsers, written to be iOS Safari-safe (`playsInline`, `muted`, scroll-snap fallback, `dvh` units); verification runs in headless Chrome desktop + mobile viewports (plus WebKit if trivially available).

### Hosting and headers

- `firebase.json`: `public: "out"`, `cleanUrls: true`, headers mirroring reference security posture (HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`), long-lived immutable caching for `/_next/static/**` and `/videos/**`, `max-age=3600` for HTML; custom 404 from static export.
- README: dev, build, preview, deploy commands; where to swap content/assets; env var.

### Verification (before claiming done)

- `npm run lint`, `npm run typecheck` (or `tsc --noEmit`), `npm run build` producing `out/` with `index.html`, `404.html`, `robots.txt`, `sitemap.xml`.
- Serve `out/` locally and drive it with headless Chrome + REA (same workflow used on the reference): desktop and mobile viewports, screenshot each section, open/close service overlay via keyboard, open/close project lightbox, verify form unconfigured state and (with a local echo endpoint) a real POST + success/error states, verify reduced-motion renders all content, verify zero third-party network requests besides the configured form endpoint, check console has no errors.
- Confirm every asset referenced in `src/data/*` exists in `public/`.

## What's left to the builder

- Exact monochrome token values, spacing scale, and type sizes derived visually from the reference screenshots.
- Mock copy wording for Lingesh (hero subtitle, about manifesto lines, service descriptions) — must read as placeholder/own content, not copied reference personal facts.
- Exact ffmpeg generation commands for mock media.
- Choice of inline SVG icon paths (use simple original icons or open-licensed shapes).
- Whether to include ScrollSmoother; default plan uses Lenis + ScrollTrigger only.

## Calls made by the designer (for partner to check)

- **Hero wordmark**: "LINGESH" as the giant display word instead of a brand alias; stored in `site.wordmark` so it's a one-line change.
- **No WebGL video mesh**: project reel uses GSAP-transformed DOM video cards instead of the reference's WebGL2 GLSL bent mesh; simpler, reliable on all devices, keeps the same editorial reel feel.
- **Simplified eye preloader** rather than pixel-matching the reference SVG paths.
- **No fake form success**: explicit unconfigured state until `NEXT_PUBLIC_CONTACT_ENDPOINT` is set; mock `contactEmail` placeholder is `hello@example.com`.
- **Mock project links** are `null` so the "VIEW PROJECT" action is hidden rather than linking to dead/placeholder URLs; social links point at generic platform homepages with placeholder handles until real ones are supplied.
- **Mock assets are generated and watermarked "MOCK"** in grayscale so they can't be mistaken for final work.
- **Placeholder canonical URL** `https://lingesh.web.app` as `NEXT_PUBLIC_SITE_URL` fallback in `site.ts` (firebase.json has no project ID yet).
- **Fidelity bar**: side-by-side section closeness and motion feel, not pixel-level diff.
- **Mock data counts**: components derive counters/tabs from array lengths so tomorrow's real data may change counts freely.
