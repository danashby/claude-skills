# Launch checklist

Run `scripts/audit.mjs` first; it covers the items marked (auto). Then do the manual items. Fix everything under "Must fix", then work down.

## Accessibility (WCAG 2.2 AA)
- (auto) axe-core: contrast, names for links/buttons/images, landmarks, heading order, lang, duplicate IDs, ARIA misuse.
- (auto) Images have alt; decorative images use `alt=""`.
- (auto) Skip link and one `<main>`.
- (auto) Reduced-motion handling exists when there are animations.
- Keyboard pass: Tab through the whole page. Every link/button is reachable, the focus ring is clearly visible on every background (including the accent and dark slabs), the order makes sense, nothing traps focus.
- Moving content (marquees, tickers, carousels) can be paused, and stops under reduced motion.
- Colour is never the only signal (status chips have text, links in text are underlined or otherwise distinct).
- Live regions (`aria-live="polite"`) on content that loads or rotates; decorative arrows `aria-hidden="true"`.
- If both themes exist, check contrast in both (the audit runs axe in both).

## Mobile
- (auto) No sideways scroll at 390px; culprits listed.
- (auto) Tap targets at least 24px; text at least 12px.
- Look at the phone screenshot top to bottom: nothing cramped against the edges (16px gutters), headings don't break mid-word, cards stack in a sensible order, the CTA is easy to reach.
- Test 320px if the audience might use small phones (narrow the window or add a viewport in the script).

## Usability
- The page answers "who is this, what do they do, what should I do next" within one screen.
- One primary action per section; button labels say what happens ("Message me on LinkedIn", not "Submit").
- Nav labels match section headings; the current page is marked.
- External links go where they say; there are no `#` placeholder links (auto).
- Loading states (skeletons) and failure states (a helpful message with a link) for anything fetched.
- Copy review: no typos, consistent names and dates, house style applied, no lone words at line ends (auto, info).

## SEO and sharing
- (auto) Unique title and description per page; Open Graph title/description/absolute image; canonical; favicon; apple-touch-icon; theme-color.
- Share preview: paste the URL into a messaging app or a preview tool after launch.
- JSON-LD where useful (Person, Organization, SoftwareApplication).
- If URLs changed from an old site, add 301 redirects for important old paths.

## Performance
- Images resized (about 2x display size), compressed, `loading="lazy"` below the fold, with width/height (auto counts those missing).
- Fonts: only the weights used, `display=swap`, preconnect, or self-hosted WOFF2.
- No heavy frameworks for a brochure site; total JS small.
- (auto) No console errors.

## Privacy and security
- (auto, ask) Every published email, phone number and downloadable document has been confirmed with the owner. CVs usually contain personal contact details.
- No personal addresses, salaries, contracts or other private documents in the deploy folder (check the file list before deploying).
- Forms: honeypot or similar spam protection; the privacy policy mentions what forms store (some hosts store submitter IP).
- Consider security headers (X-Content-Type-Options, Referrer-Policy, frame-ancestors) via the host config.

## Deploy
- The user approved this specific deploy.
- Only the site folder is uploaded; list its files first.
- After deploy: key pages and assets return 200, the audit passes against the live URL, screenshots look right, functions/APIs respond.
- Tell the user the previous version's ID and how to roll back; warn about removed pages.
- If anything private was ever deployed, list old deploys to delete (permanent deploy URLs keep serving old files).
