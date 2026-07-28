# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single static landing page for Olivim Films (audiovisual production studio), in Brazilian
Portuguese. No build step, no framework, no package manager — three files:

```
index.html             all markup, in section order top to bottom
assets/css/style.css    all styles
assets/js/main.js       all behavior, one IIFE
assets/media/           videos, photos, share image
assets/fonts/           self-hosted Archivo + DM Mono (latin subset only, see style.css)
robots.txt              crawl rule + sitemap pointer
sitemap.xml             single-URL sitemap (one-page site)
```

## Running locally

```bash
npx serve .
```

Opening `index.html` directly from disk also works, but a local server avoids media-loading
restrictions (the hero video scrub in particular).

There is no lint, build, or test command — there is no package.json. Verify changes by loading
the page in a browser and exercising the interaction (scroll the hero, toggle portfolio filters,
submit the form, resize across the 600/900/1120/1200px breakpoints).

## Architecture

**Everything is one page, one stylesheet, one script — no modules, no bundler.** `main.js` is a
single IIFE with clearly separated concerns (header shrink, mobile menu, scroll-reveal, lazy
media loading, hero scrub, reel play/pause, portfolio filter, contact form). Keep new behavior
in that same file, in its own commented block, rather than adding new files.

**The hero is a scroll-scrubbed video, not an animation.** `#topo` contains a tall `.hero__track`
whose height defines how much scroll maps to the clip's duration. `.hero__pin` is
`position:sticky` and holds still for that whole scroll distance. `main.js` computes scroll
progress (0–1) within the track and sets `heroClip.currentTime` accordingly — the video is
scrubbed frame-by-frame by scroll position, not played. Only one `currentTime` seek is ever in
flight (`buscando` flag); rapid scrolling queues the latest requested position instead of
stacking seeks. `prefers-reduced-motion` disables the scrub entirely and freezes the clip at its
final frame.

**The hero clip (`assets/media/hero-lens.mp4`) is a full-bleed 16:9 cinematic background, not a
masked/blended object.** An earlier version showed a smartphone being assembled, composited onto
the dark section with `mix-blend-mode:lighten` + a mask (see README §2 for the history, kept for
context). That concept was replaced — it risked reading as phone repair rather than premium video
production. The current clip is shown as-is (`.hero__art{ inset:0 }`, `object-fit:cover`, no mask,
no blend, no filter): the footage itself is the quality argument. `.hero__art::after` applies the
same dark gradient as `.hero__plate::after` purely for text legibility. Before touching
`.hero__art`, `.hero__pin`, or the `seek`/`render` functions in `main.js`, see README §2 for the
full rationale.

**Section theming is variable-driven, not class-per-color.** `.s--ink` (near-black), `.s--paper`
(white), `.s--bone` (warm beige) each set local CSS custom properties (`--bg`, `--fg`, `--muted`,
`--line`, `--btn-*`) that every component inside reads. To add a themed section, apply one of
these three classes to the `<section>` — don't hardcode colors in a new component.

**The page is intentionally monochromatic.** Color comes only from media (video/photos). Don't
introduce brand colors into CSS, including for the WhatsApp button, which is white/black by
design.

**Lazy loading is `data-src` + `IntersectionObserver`**, 300px rootMargin. Any new `<img>`/
`<video>` that shouldn't load eagerly needs `data-src` (not `src`) and will be picked up
automatically by the existing observer in `main.js` — no per-element wiring needed.

**Scroll-reveal is `data-reveal` + `IntersectionObserver`.** Any element with `data-reveal`
fades/slides in when scrolled into view, staggered by its position among reveal-marked siblings.
Respects `prefers-reduced-motion` (reveals immediately, no animation).

**WhatsApp integration has one source of truth for the phone number**: `WA_PHONE` in
`main.js`. The contact form builds a pre-filled WhatsApp message client-side and opens
`https://wa.me/<WA_PHONE>?text=...`; if `WA_PHONE` is ever emptied, the code falls back to
copying the summary to clipboard and pointing at `WA_SHORTLINK`. The same number is also
hardcoded in several places in `index.html` (floating `.wa` button, footer link + `tel:`,
form fallback link, JSON-LD `telephone`/`sameAs`) — when the number changes, update **all** of
these, not just the JS constant. See README.md section 1.1 for the full list and why the number
needs verification (it may be missing a digit).

**Typography carries brand meaning.** Headings alternate two states of the same variable font
(Archivo) on the weight/width axes — thin/condensed vs. bold/expanded (`.h2 .lt` / `.h2 .hv`,
`font-variation-settings`) — inside the same phrase. DM Mono is reserved for labels, timecodes,
and data (`.tc-label`, `.hud`, ticker), never body copy. Keep this contrast pattern rather than
introducing new type styles.

**Timecode/viewfinder motif is the page's visual signature.** Section labels read as timecodes
(`00:03 / Estrutura`), the hero has a live `REC 00:00:00:00` counter, and media frames get
camera-viewfinder corner brackets (`.viewfinder`). Numbering (`tc-label`, `Etapa 01–04`) is only
used where a real sequence exists (the process steps, section order) — service cards and
benefit lists are deliberately unnumbered because they have no order. Keep that distinction when
adding content.

**Portfolio filtering** (`#reels`/`.chip`) is plain DOM show/hide by `data-niche` matching
`data-filter`, not a routing or state library — extend it the same way if more segments are
added.

## Content gaps ("LACUNA")

Several places in `index.html` are marked with a `LACUNA` comment (Portuguese for "gap") where
the original briefing didn't specify real content: pricing, exact deliverables per service,
Club Olivim+ subscription plan details/pricing, region served, email address. **Do not invent
numbers, prices, client names, or stats to fill these** — the existing placeholder copy (e.g.
"defined at diagnosis") is intentional; follow the same pattern for any new instance of missing
briefing data. The three testimonials in `#depoimentos` are explicitly fake placeholder copy
(flagged on-page with `.demo-flag` and in a comment) — real ones require written client
authorization before replacing them.

## Before publishing (see README.md for full detail)

- Verify the WhatsApp number (`WA_PHONE` in `main.js`) actually opens a chat at
  `https://wa.me/5566996175440` — it was transcribed from an 8-digit source and Brazilian
  mobiles are 9 digits, so it may be off by one digit.
- Replace the three placeholder testimonials with authorized real ones.
- Fill in `assets/media/` video/photo slots (empty slots don't break layout — a placeholder
  frame renders instead).
- Replace `https://www.olivimfilms.com.br/` (canonical link, Open Graph tags, JSON-LD) with the
  real domain, and generate `assets/media/og-image.jpg` (1200×630).

## Conventions

- BEM-ish class naming (`.hero__track`, `.card__tag`, `.btn--invert`) — follow existing patterns
  in `style.css` for new components.
- Mobile-first CSS; breakpoints at 600px, 900px, and 1200px (plus 1120px specifically for the
  hero's two-column layout).
- All UI copy and comments are in Portuguese (pt-BR) — match this for any new content or code
  comments.
- CTAs carry `data-cta="<name>"` attributes (e.g. `hero-primario`, `club`, `flutuante`,
  `footer-whatsapp`) intended for future analytics event tracking — add one to any new CTA.
- No JS framework, no jQuery, no build tooling — keep additions dependency-free and consistent
  with the vanilla-JS style in `main.js` (small helpers `$`/`$$`, `IntersectionObserver` for
  scroll-driven behavior, `requestAnimationFrame`-throttled scroll handlers).
