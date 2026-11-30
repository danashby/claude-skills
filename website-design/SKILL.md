---
name: website-design
description: Design, redesign, build, audit and launch distinctive static websites (personal profiles, portfolios, product and app sites, studio, coaching or consultancy sites, landing pages, blogs) with a repeatable process - brand intake from a logo or 2-3 colours, real-content inventory, 2-3 mockup directions, a token-based design system, accessibility/mobile/SEO/privacy checks via a bundled Chrome audit script, and careful deployment. Use this whenever someone wants to make a website or web page look less dated or templated, redesign or rebuild a site, create a new marketing/profile/app site, compare design directions, add a section or page to a site, check a site for accessibility, mobile layout or launch readiness, or deploy a static site, even if they never say "design system" or "audit".
---

# Website design

A process for making small static websites that look intentional, read well on a phone, pass accessibility checks, and don't leak anything the owner didn't mean to publish. It was distilled from redesigning a set of real product, studio and personal sites, so the defaults are opinionated. Adapt them to the brief; the reasons are given so you can tell when a rule doesn't apply.

## The workflow

Work through these stages in order. Skipping the early ones is the usual reason a redesign gets rebuilt twice.

### 1. Brief and brand intake

Ask for what you can't work out yourself, in one short round of questions:

- **Purpose and audience.** Who should do what after visiting? (hire, book, download, read, get in touch)
- **Brand starting point.** Ask for a **logo, or 2-3 colours** to build from. With a logo, derive the palette from it (sample the dominant colours; check them for contrast before committing). With colours, treat the first as the brand colour, the second as the accent, the third as a neutral or support colour. With neither, propose two palettes and let them pick. A palette is a starting point; you'll add neutrals (page, card, ink, muted, rule) around it.
- **Light, dark or both.** Ask. Don't add a dark theme just because you can: some owners actively prefer one look, and a second theme doubles the contrast work. Default to light-only if they have no view.
- **Existing site and content.** If there's a current site, read all of it (local files and the live URL, which may be newer than any local copy), plus any CV, docs, or sister sites.
- **Contact route** and **hosting/domain**, if relevant.

If the conversation already answers some of these, don't re-ask; confirm your understanding in a line instead.

### 2. Content inventory (before any design)

Design follows content. List what exists: headline claims, numbers, roles/products, testimonials, frameworks/services, media, contact routes. Then:

- **Hunt for template leftovers** in old sites: lorem ipsum, stock blog posts, `email@example.com`, placeholder portfolio items, typos. These are why old sites look "dated and basic", and they must not survive the redesign.
- **Use real content only.** Never invent metrics, dates, job titles, client names or quotes. If a design pattern wants data you don't have (a "before" state, a number), either find it in the user's material or mark it clearly as needing their confirmation. List every inferred claim when you hand over.
- **Quotes stay verbatim.** You may trim with an ellipsis, but don't paraphrase inside quotation marks, and keep the person's name and title accurate.
- **Ask about house style.** Many people have copy rules (e.g. avoided punctuation, voice). Apply them to everything you write, including mockups.

### 3. Directions, then mockups

Offer 3-4 genuinely different directions in prose first: name, palette, type pairing, one signature element, and who it suits. See `references/directions.md` for a catalogue of proven directions and how to pitch them. Give a recommendation.

When the user picks (often "I like 1, 2 and 3"), build **homepage mockups with real content** for each chosen direction:

- Put them in a `mockups/` folder **outside the deploy directory**, with an `index.html` linking them and a `phones.html` that shows each in a 390px-wide iframe side by side.
- Each mockup is a single self-contained HTML file. Make them good enough to judge, not complete.
- Expect the user to mix and match ("the before/after one, plus the Leadership as a Host section from the other"). That's the point of mockups.

### 4. Build

Build the chosen direction as a real site following `references/design-system.md`. The essentials:

- **Static first.** Hand-written HTML/CSS/JS, no build step, unless the site truly needs one (a real blog with many posts, for example). Static sites are fast, cheap and leave nothing to patch.
- **Tokens on `:root`** for every colour; components only reference tokens. This makes theme changes and audits trivial.
- **A three-font system:** a characterful display face, a readable body face, and a mono for labels/metadata. Avoid the defaults everyone uses (Inter/Roboto/Poppins as the display face is what makes sites look templated).
- **One accent colour** used sparingly for emphasis and the primary action.
- **Mobile layout from the start:** 16px side gutters, single column under ~620px, no sideways scroll ever.
- **One page until it needs two.** When adding a second page, move CSS into a shared stylesheet and shared JS into a file, so pages can't drift apart.
- **Progressive enhancement:** content and final values are in the HTML; JavaScript only animates or enhances. A count-up stat should already say "+40%" in the markup.
- **Motion respects `prefers-reduced-motion`**, and anything that moves on its own (marquees, tickers) can be paused.

### 5. Verify

Run the bundled audit against every page, fix, and re-run until "Must fix" is empty:

```bash
node <skill-dir>/scripts/audit.mjs <site-folder-or-url> --pages /,/about --out <scratch>/audit
```

It serves a folder locally (Netlify-style `/about` -> `about.html`), drives headless Chrome at desktop (1440px) and a **true** 390px phone width, tests the dark theme too if the CSS has one, and reports:
axe-core WCAG 2.2 AA violations (contrast, names, landmarks, headings), sideways scroll and its culprits, broken/stretched images, tap targets under 24px, text under 12px, console errors, missing title/description/Open Graph/favicon/canonical, skip link and `<main>`, reduced-motion handling, placeholder text, dead `#` links, broken links, lone-word line endings, and published emails/phone numbers/documents. It saves full-page screenshots and `report.md`.

Then **look at the screenshots yourself** (desktop and phone): the script can't judge hierarchy, rhythm or whether the page feels right. Use `references/launch-checklist.md` for the manual checks (keyboard pass, real-device feel, copy review).

Notes on running it: needs Node 22+ and Chrome/Chromium (`CHROME_PATH` to override). It fetches axe-core from cdnjs once and caches it; `--no-axe` skips that when offline. Sites with serverless functions or API routes need auditing at a URL where those run (a dev server or the live/preview deploy), since the folder server only serves static files.

### 6. Privacy check (before anything goes public)

The audit's **"Ask the owner"** section lists every email address, phone number and downloadable document (PDF/DOCX) on the site. **Stop and ask the user about each one** before publishing: "Your CV includes your phone number and personal email; do you want that public?" Brand or role addresses (hello@, an app's support alias) are usually intended; personal ones often aren't, and CVs almost always contain them. Offer alternatives: LinkedIn, a contact form that hides the address (e.g. Netlify Forms), or a CV export without contact details.

Removal isn't instant everywhere: many hosts keep old deploys reachable at permanent URLs (Netlify: `<deploy-id>--<site>.netlify.app`). If something private was ever deployed, tell the user which old deploys to delete.

### 7. Deploy and confirm

Deploying replaces what's live and publishes content, so **ask before every deploy**, even if an earlier one was approved. Then:

- Deploy only the site folder (never mockups, scratch files or source documents).
- Re-run the audit against the live URL, check key pages and assets return 200, and spot-check a screenshot.
- Tell the user what the previous version was and how to roll back.
- Warn when a deploy removes pages the old site had (old links will 404) and offer redirects.

## Gotchas worth knowing

- **Preview over HTTP, never `file://`.** Relative assets, SVGs and fetches silently fail from `file://`, especially in folders with spaces in the path. Use a local server (`python3 -m http.server -d <dir> <port>`; pick an unusual port, common ones are often taken).
- **Headless Chrome's minimum window is ~500px wide**, so `--window-size=390,...` screenshots are lying about mobile. Use the audit script (which sets a true device viewport) or an iframe at 390px.
- **`<img width height>` plus CSS `aspect-ratio` needs `height: auto`**, or the height attribute wins and the image stretches.
- **Padding shorthand overrides gutters.** `.hero { padding: 64px 0 }` on an element that also has `.wrap { padding: 0 24px }` silently removes the side gutter. Use `padding-top`/`padding-bottom` on sections and `padding-left`/`padding-right` on wrappers, including inside media queries.
- **Lone words on the last line** look broken. Use `text-wrap: balance` for short headings and intros, `text-wrap: pretty` for paragraphs.
- **Feeds and third-party data**: many blog feeds have no CORS headers, so the browser can't fetch them. Proxy through a tiny serverless function with CDN caching (stale-while-revalidate) and a graceful fallback message.
- **Expect content quirks** when parsing feeds (WordPress excerpts drop line breaks; series labels vary). Test the parser against the real feed before designing around it.
- **Contrast of "muted" text** is the most common accessibility failure. Mid-grey on an off-white background usually fails 4.5:1; check the muted token early.

## Reference files

- `references/design-system.md` - tokens, type scale, layout, the component patterns (hero, section heads, before/after cards, stat rows, marquees, list rows, slab cards, CTAs), motion and dark-mode rules, with CSS. Read when building.
- `references/directions.md` - catalogue of design directions with palettes, type pairings and signature elements, and how to present options. Read at stage 3.
- `references/launch-checklist.md` - the full pre-launch checklist (accessibility, usability, mobile, SEO and sharing, performance, privacy, content, deploy). Read at stages 5-7.
- `scripts/audit.mjs` - the automated audit described above.
