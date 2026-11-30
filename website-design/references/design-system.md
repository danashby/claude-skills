# Design system

How to turn a brand starting point into a consistent, accessible site, plus the component patterns that have worked well. Snippets are starting points; rename tokens to suit the brand.

## Contents
1. Tokens
2. Palette from a logo or 2-3 colours
3. Typography
4. Layout and spacing
5. Component patterns
6. Motion
7. Light and dark
8. Page plumbing (head, landmarks, icons)
9. Multi-page structure and data

---

## 1. Tokens

Define every colour once on `:root`. Components reference tokens only, never raw hex. This keeps contrast fixes to one line and makes a dark theme possible later.

```css
:root {
  --bg: #f2ede3;        /* page */
  --card: #fbf8f2;      /* raised surface */
  --ink: #111110;       /* body text, rules, primary buttons */
  --ink-2: #3d3b36;     /* secondary text */
  --muted: #6b665c;     /* labels, dates. Check 4.5:1 on --bg AND --card */
  --rule: #d8d1c3;      /* hairlines, dashed dividers */
  --slab: #111110;      /* dark feature blocks */
  --slab-ink: #f2ede3;
  --accent: #ffd400;    /* the one highlight colour */
  --on-accent: #111110; /* text on the accent, fixed in every theme */
  --display: "Archivo", system-ui, sans-serif;
  --body: "Archivo", system-ui, sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, monospace;
}
body { background: var(--bg); color: var(--ink); } /* always set an explicit body background */
```

Rules of thumb:
- **Muted text fails contrast more than anything else.** A light grey on cream (e.g. #858074 on #f2ede3) is about 3.4:1 and fails. Darken muted tokens until they pass 4.5:1 on every surface they sit on.
- **Text on the accent colour gets its own token** (`--on-accent`). A dark theme flips `--ink` to light, and yellow highlights with light text become unreadable.
- Give brand-coloured "slabs" (dark feature cards) their own ink tokens, so they don't depend on the page theme.

## 2. Palette from a logo or 2-3 colours

1. **Brand colour** (colour 1): logo mark, headers, slabs or large fills.
2. **Accent** (colour 2): highlights, primary CTA, active nav, key numbers. Use sparingly; it should mean "look here".
3. **Support** (colour 3, optional): a secondary fill, a category colour, or a tint for surfaces.
4. **Derive neutrals** from the brand hue: a page background slightly tinted toward the brand (cream for warm brands, cool off-white for blue ones), a card surface a step lighter, ink near-black with a hint of the hue, muted and rule greys.
5. **Check contrast before designing**: ink on bg and card, muted on bg and card, on-accent on accent, slab-ink on slab. Aim for 4.5:1 for text, 3:1 for large text (24px+, or 18.66px+ bold) and UI boundaries.

From a logo: sample its dominant colours (by eye from the image, or with ImageMagick `magick logo.png -colors 4 -unique-colors txt:`), then follow the same steps. Logos often use a saturated colour that fails as text on white; keep it for fills and use a darker shade for text.

When a site sits alongside sister sites, give each its own palette but keep shared habits (the three-font system, mono labels, generous spacing) so they read as a family.

## 3. Typography

Use three roles:

| Role | Use | Good choices (Google Fonts) |
|---|---|---|
| Display | h1/h2, big numbers, card titles | Archivo (wide axis, `font-stretch`), Fraunces, Bricolage Grotesque, Big Shoulders Display, Space Grotesk, Young Serif |
| Body | paragraphs, UI | Archivo, Figtree, Source Serif 4, IBM Plex Sans, Inter Tight |
| Mono | labels, dates, tags, kickers | IBM Plex Mono, JetBrains Mono |

- Load only the weights/axes used, with `display=swap` and `preconnect`. For stricter performance or a strict Content Security Policy, self-host WOFF2 files.
- Scale headings with `clamp()`: `font: 800 clamp(48px, 7.4vw, 112px)/.92 var(--display);`
- Uppercase display headings need tight tracking (`letter-spacing: -.03em`); mono labels need loose tracking (`.06em`) and 12-13px size.
- Body 16-18px, line-height 1.6, measure 45-75 characters (`max-width: 60ch`).
- `p, h1, h2, h3, li { text-wrap: pretty; }` and `text-wrap: balance` for short intros, to avoid lone words on the last line.
- Never set text below 12px; mono labels at 11px are a common audit warning.

## 4. Layout and spacing

```css
.wrap { max-width: 1240px; margin: 0 auto; padding-left: 24px; padding-right: 24px; }
section.block { padding-top: 40px; padding-bottom: 100px; }
@media (max-width: 620px) {
  .wrap { padding-left: 16px; padding-right: 16px; } /* longhand, so section padding survives */
  section.block { padding-bottom: 72px; }
}
```

- Two breakpoints are usually enough: ~960px (grids to 1-2 columns, nav collapses) and ~620px (single column, smaller padding).
- Never allow sideways scroll. Wide things (marquees, tables, code) live in an `overflow: hidden` or scroll container.
- Tap targets at least 24x24px (44x44 comfortable). Inline links in paragraphs are exempt, but nav, footer and icon links aren't.

## 5. Component patterns

### Header
Logo (wordmark with a highlighted word, or SVG mark) left, nav right, primary CTA as a filled pill. Collapse to logo + CTA on phones rather than building a hamburger menu for 4 links. Mark the current page with `aria-current="page"` and style it. The logo links to the home page (`href="/"`), never `#`.

### Hero
Big claim, small mono kicker above it, one supporting element (portrait card, product shot, ticker, diagram). Keep the primary CTA visible without scrolling on desktop.

### Before → after ticker
For change-focused people or products. A rotating line: struck-through "before" (muted), arrow, highlighted "after", small mono context. Ship the first pair in the HTML; JS rotates. Respect reduced motion (show one static pair).

```css
.swap .b { color: var(--muted); position: relative; }
.swap .b::after { content: ""; position: absolute; left: 0; top: 55%; height: 4px; background: var(--ink); width: 0; animation: strike .5s .5s forwards; }
.swap .a { background: var(--accent); color: var(--on-accent); padding: 0 .18em; }
@keyframes strike { to { width: 100%; } }
```

### Section head
Huge uppercase title left, one-sentence intro right (balanced), thick rule beneath. Gives long pages a clear rhythm.

```css
.sh { display: flex; align-items: end; justify-content: space-between; gap: 24px; flex-wrap: wrap; border-bottom: 3px solid var(--ink); padding-bottom: 18px; margin-bottom: 32px; }
.sh p { max-width: 40ch; text-wrap: balance; }
```

### Result / case cards
One card per role, project or client: name, dates (mono), role line, a **before → after** row (struck before, highlighted after), then a metrics row. Feature the strongest one as a full-width dark slab. Where there is no result yet (a new role), show "The mission" and a row of "in progress" chips instead of inventing numbers.

### Metrics with count-up
Put the final value in the HTML; on scroll into view, JS resets to 0 and counts up. Without JS, or with reduced motion, the real number shows.

### Testimonial marquee
A slow horizontal scroll of short verbatim quotes on a dark band. Duplicate the items in JS (marking clones `aria-hidden`), pause on hover, add a visible Pause button, and under reduced motion show them as a static wrapped list.

### Philosophy / values section
A pull-quote statement on the left, an explanatory paragraph and value chips on the right, then a grid of 6 cards, each with a mono kicker, title, line, and an outcome line ("So that → ...").

### List rows
For frameworks, posts, services: thumbnail or date column, title + one-line description, arrow. Whole row is the link; it fills with the accent on hover. Scales well and stays readable on phones (stack the columns).

### Sister-brand cards
When a person or company runs other ventures, give each its own card **in that brand's colours** (logo, tagline, 2-3 facts, a link), so they read as separate brands sharing a page.

### Recognition strip
Awards first (as a highlighted full-width item), then education and certifications in a 3-column grid of year, title, detail.

### CTA block
A full-bleed accent block with a big question-style heading ("What's your before?"), one sentence, and 2-3 pill buttons. Use the owner's preferred contact route (see privacy, SKILL.md stage 6).

### Footer
Copyright and location, plus links to sister sites and profiles. Footer links are often under 24px tall; give them padding.

## 6. Motion

- Motion should explain or reward (a strike-through revealing an after, a number counting to its value), not decorate.
- Wrap every animation in a reduced-motion fallback:

```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .track { animation: none; flex-wrap: wrap; }
  .swap .b::after { animation: none; width: 100%; }
}
```
and check `matchMedia('(prefers-reduced-motion: reduce)')` in JS before starting intervals.
- Anything that moves for more than 5 seconds needs a pause control (WCAG 2.2.2).

## 7. Light and dark

Ask the owner. If both are wanted, put dark overrides in a guarded block so a future manual toggle can work:

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --bg: #141310; --card: #1c1a16; --ink: #f2ede3; --muted: #a39d90; /* ... */ }
}
:root[data-theme="dark"] { /* same overrides */ }
```
plus `<meta name="color-scheme" content="light dark">` and two `theme-color` metas. If light-only, set `<meta name="color-scheme" content="light">` and a single `theme-color`, and remove dark CSS entirely (the audit tests whichever exists).

Hover shadows that use `--ink` vanish in dark mode; give them their own token.

## 8. Page plumbing

Every page:
- `<html lang>`, charset, viewport, a unique `<title>` and `meta description`.
- Open Graph title/description/url and an **absolute** `og:image` URL; `twitter:card`.
- `link rel="canonical"`, favicon (SVG is fine), apple-touch-icon (180px PNG), `theme-color`.
- A skip link (`<a class="skip" href="#main">`) that appears on focus, and a single `<main id="main">`.
- One `h1`; headings in order (a featured card under an `h2` section uses `h3`, but a page without an `h2` above it shouldn't jump `h1` → `h3`).
- Images: meaningful `alt` (or `alt=""` when decorative), `width`/`height` attributes with CSS `height: auto`, `loading="lazy"` below the fold, resized to ~2x display size.
- Optional JSON-LD (`Person`, `Organization`, `SoftwareApplication`) for richer search results.
- Visible focus styles: `a:focus-visible, button:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }`.
- `<aside>` must not sit inside `<main>` sections as a landmark misuse; use a `div` for decorative side cards inside sections.

## 9. Multi-page structure and data

```
site/
  index.html
  about.html            /about via host rewrite (Netlify: [[redirects]] from="/about" to="/about.html" status=200)
  css/site.css          shared styles once there are 2+ pages
  js/                   shared behaviour (rendering helpers)
  assets/               images, icons, logos
  netlify/functions/    serverless helpers (feeds, forms) if needed
  netlify.toml
```

- Mockups, scratch files, source documents and audit output never live inside the deploy folder.
- If the host caches CSS/JS immutably, version the URLs (`site.css?v=20261128`) and bump on every change.
- External data (blog feeds, app status) goes through a cached serverless function with a fallback message, so the page never shows an error or empty box.
