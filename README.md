# Lingesh Portfolio

A monochrome, editorial, scroll-driven personal portfolio for **Lingesh**, built with Next.js 15 (App Router, static export), React 19, TypeScript, Tailwind CSS v4, GSAP 3.15 (ScrollTrigger, `@gsap/react`) and Lenis smooth scroll.

This repository currently ships with **clearly-labelled mock content and mock grayscale media** so the whole experience can be reviewed end to end. Every visible string lives in `src/data/*` and every asset lives under `public/`, so real content can be dropped in later without touching components.

## Stack

- **Next.js 15.5** static export (`output: "export"`, `images.unoptimized`) → deployable `out/` folder
- **Tailwind CSS v4** with design tokens in `src/app/globals.css`
- **GSAP 3.15** + **Lenis** for scroll choreography and smooth scrolling
- **Local WOFF2 fonts** via `next/font/local`: Anton, Archivo 900, Inter, Newsreader (OFL licensed, licences in `src/app/fonts/OFL-*.txt`)
- **Vitest + Testing Library + jsdom** for unit/component tests

## Getting started

Requires Node 20+ (developed on Node 24) and npm.

```bash
npm install
cp .env.example .env.local   # optional, see "Enabling the contact form"
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Build and statically export the site to `out/` |
| `npm run start` | Serve the exported `out/` folder locally (`npx serve@latest out`) |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the Vitest suite once |
| `npm run generate:assets` | Regenerate all mock videos, posters, images and `icon.svg` with ffmpeg |

The asset generator needs `ffmpeg` on `PATH` and either `cwebp` or a WebP-capable `sips` for the portrait image. It draws everything procedurally in Node (no ImageMagick, Pillow, drawtext-enabled ffmpeg or network access required) and finishes in about half a minute.

## Swapping in real content

Components never hard-code copy or media paths. Edit the typed data files:

| File | Holds |
| --- | --- |
| `src/data/types.ts` | Shared TypeScript shapes for every content file |
| `src/data/site.ts` | Name, wordmark, role, SEO title/description/keywords, canonical URL (`NEXT_PUBLIC_SITE_URL`), contact email, socials, hero copy, contact copy, footer copy, preloader label, 404 copy |
| `src/data/projects.ts` | `PROJECTS` array (title, `video`, `mobileVideo`, `poster`, optional `href`) and `PROJECTS_COPY` section labels |
| `src/data/services.ts` | `SERVICES` array (title, roman numeral, summary, intro, details, 5 capabilities, image + alt) and `SERVICES_COPY` |
| `src/data/about.ts` | Manifesto lines, 3 images + alts, bio segments (text or link), aside items |
| `src/data/navigation.ts` | `EXPLORE_LINKS` and derived `FOOTER_COLUMNS` |

Counters, numbering and tabs are derived from array lengths, so adding or removing a project, service or social link updates the UI automatically. Keep `roman` numerals on services sequential (`I`, `II`, `III`, …) — `toRoman()` in `src/lib/format.ts` is available if you prefer to compute them.

Project cards hide the "View Project" link while `href` is `null`. Set a URL string to enable it in the lightbox.

### Replacing media

Replace files under `public/` keeping the same paths (or update the paths in `src/data/*`):

- Project videos (desktop, 16:9): `public/videos/opt/proj-N.mp4`
- Project videos (mobile, 9:16 or cropped): `public/videos/mobile/proj-N.mp4`
- Project posters: `public/videos/posters/proj-N.jpg`
- Hero portrait: `public/images/portrait.webp` (decoded into canvas particles on desktop; keep the image CORS-friendly/same-origin)
- About images: `public/images/about-1.jpg` … `about-3.jpg`
- Service thumbnails: `public/images/service-*.jpg`
- Contact/showcase image: `public/images/showcase.jpg` (also used as the OG image via `SITE.ogImage`)
- Favicon: `public/icon.svg`

Run `npm run generate:assets` any time you want fresh placeholders; it overwrites the mock files above.

## Enabling the contact form

The form POSTs JSON (`{ name, email, message, _gotcha, access_key? }`) to `NEXT_PUBLIC_CONTACT_ENDPOINT`. Without that variable, the site is honest about it: users see a notice with the contact email and the submit button is disabled — nothing pretends to send.

1. Create a form endpoint, e.g. [Web3Forms](https://web3forms.com) (also provides an access key) or any compatible service that accepts a JSON POST.
2. Put the values in `.env.local`:

   ```bash
   NEXT_PUBLIC_CONTACT_ENDPOINT=https://api.web3forms.com/submit
   NEXT_PUBLIC_CONTACT_ACCESS_KEY=your-access-key
   ```

3. Rebuild (`npm run build`). `NEXT_PUBLIC_*` values are inlined at build time, so a rebuild (and redeploy) is required after changing them.

The form only shows success when the response is 2xx **and** the body does not report `success: false` or a truthy `error`. Network failures, non-2xx responses and explicit error payloads all show an error alert and keep the draft. A hidden `_gotcha` honeypot silently drops bot submissions.

## Deploying to Firebase Hosting

`firebase.json` is configured for static hosting from `out/`, with `cleanUrls`, security headers (frame denial, nosniff, referrer policy, permissions policy, HSTS) and long-lived caching for hashed assets, `/videos/**` and short caching for HTML.

```bash
npm run build
firebase login                        # once
firebase use --add                    # pick or create your Firebase project (placeholder until real deploy)
firebase deploy --only hosting
```

The canonical URL defaults to `https://lingesh.web.app`. Set `NEXT_PUBLIC_SITE_URL` before building if you host on a different domain so canonical/Open Graph/sitemap/robots all point there.

## Notes on motion and accessibility

- `prefers-reduced-motion: reduce` skips Lenis, GSAP entrances, the particle canvas, the preloader and the pinned horizontal reel; the reel falls back to native horizontal scrolling with CSS snap (also the fallback on mobile/reduced-motion desktop).
- The preloader has a 1200 ms fallback timer and unmounts on `load`, so it can never trap the page.
- Project lightbox and service overlay lock body scroll, trap Tab focus, close on Escape/backdrop/close button and restore focus to the trigger.
- Video playback failures (`play()` rejection) are swallowed so blocked autoplay never breaks the reel; posters remain visible.
- Decorative media carries `aria-hidden` or empty `alt`; all interactive controls have accessible names.

## Tests

```bash
npm test
```

Coverage includes data integrity and mock asset presence, SEO metadata/JSON-LD/robots/sitemap, smooth-scroll provider options and cleanup, preloader timing and reduced-motion behaviour, hero counter/particles, project reel attributes and rejected `play()` handling, lightbox focus/accessibility, about content, services overlay tab switching and focus return, contact submission semantics (including false-success 2xx responses) and footer link safety.
