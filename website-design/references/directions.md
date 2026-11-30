# Design directions

Offer 3-4 directions that differ in **concept**, not just colour. Each pitch should fit in 4-6 bullets: the idea in one line, palette, type pairing, one signature element, and who it suits (plus any risk). Recommend one, or a combination, and say why.

Pick directions that fit the brief. A product site, a personal profile and a studio site need different stories. The catalogue below shows proven options; invent new ones when the subject suggests a better metaphor (the strongest sites borrow a metaphor from the subject itself: a cinema for a film-finder app, a calm landscape for a screen-time app, a good host for a leadership coach).

## Catalogue

### Editorial profile
- **Idea:** reads like a long-form magazine feature.
- **Palette:** warm paper (#f6f1e8), near-black ink, one strong accent (vermilion #c8402a).
- **Type:** big serif display (Fraunces, Newsreader) with a clean sans body (Inter Tight).
- **Signature:** a margin column of numbers beside the career story; testimonials as huge pull quotes.
- **Suits:** senior people, consultants, writers. Calm and premium. Weaker for skimmers.

### Systems map
- **Idea:** the subject is a connected system; the hero is an interactive node diagram.
- **Palette:** dark slate (#0d1318) with 3 signal colours, one per domain.
- **Type:** Space Grotesk + JetBrains Mono.
- **Signature:** animated SVG diagram (hover a node to highlight its cluster and show a proof point); metro-line timeline with clickable stops.
- **Suits:** technical leaders, platform products, framework authors. Distinctive, can feel cold; needs restraint and warm copy.

### Before → after
- **Idea:** every role or project told as a transformation with evidence.
- **Palette:** cream (#f2ede3), black, highlighter yellow (#ffd400).
- **Type:** wide uppercase Archivo (variable width axis) + IBM Plex Mono.
- **Signature:** struck-through "before" turning into a highlighted "after"; count-up metrics; quote marquee.
- **Suits:** change agents, consultants, agencies, anyone with measurable results. Direct and fast to skim. Only works if real before/after data exists.

### Voices first
- **Idea:** lead with what other people say.
- **Palette:** warm neutrals with a soft brand tint.
- **Signature:** hero is one strong quote with name and title; the page alternates the owner's story with short quotes.
- **Suits:** coaches, mentors, service businesses with strong testimonials. Needs good portrait photography.

### Product showcase
- **Idea:** the product is the hero; real screenshots in device frames.
- **Palette:** derived from the app icon; dark or light to match the app.
- **Type:** a display face matching the app's personality (Big Shoulders Display for cinematic, Young Serif for calm) + Figtree body.
- **Signature:** a metaphor section tied to the product (film-strip "reels", end-credits list of supported services, ticket-style pricing).
- **Suits:** app and SaaS sites. Use real screenshots from a release build, never mockups of features that don't exist.

### Studio / maker
- **Idea:** a one-person or small studio showing process and products.
- **Palette:** deep navy (#0b1b33) with a bright accent (cyan #22d3ee) and a second warm accent.
- **Type:** Space Grotesk + IBM Plex Sans + Plex Mono.
- **Signature:** product cards with live/testing status chips; "how I work" in 3 steps; the name story.
- **Suits:** indie developers, agencies, freelancers.

### Host / community
- **Idea:** warmth and belonging; a metaphor of hospitality.
- **Palette:** deep jade (#123a30), sage-white, candle gold (#f0b43c), a claret accent.
- **Type:** Bricolage Grotesque + Source Serif 4, a script face only for the logo.
- **Signature:** "what a good host does" list; framework cards; talks/coaching split.
- **Suits:** coaches, community leaders, facilitators.

## Presenting options

1. Lead with any fixes that apply whatever the direction (template leftovers, broken links, one page instead of tabs, contact privacy).
2. Pitch the directions as a short list, each 4-6 bullets.
3. Recommend one, or a blend ("1's typography with 3's result cards").
4. Offer to build homepage mockups of the chosen 2-3 with real content, so the user compares in a browser rather than in their imagination.

## Building mockups

- One self-contained HTML file per direction in `mockups/` (outside the deploy folder), plus `index.html` linking them and `phones.html` with 390px iframes side by side.
- Use real content and real photos from the start; lorem ipsum hides whether a design works.
- Check desktop and phone screenshots before showing them.
- When the user picks, list everything in the chosen mockup that still needs their confirmation (inferred claims, before states, trimmed quotes).
