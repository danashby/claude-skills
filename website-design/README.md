# Website Design Skill

A Claude skill for designing, redesigning, building, auditing and launching distinctive static websites: personal profiles, portfolios, product and app sites, studio and consultancy sites, landing pages and blogs. It turns "my site looks dated and basic" into a repeatable process, from brand intake to a verified, accessible launch.

## What it does

- **Brand intake:** asks for a logo or 2-3 colours, works out a full palette from them, and checks contrast before designing
- **Content first:** inventories the real content, hunts down template leftovers (lorem ipsum, stock blog posts, placeholder emails), and never invents metrics or quotes
- **Design directions:** pitches 3-4 genuinely different concepts, then builds homepage mockups with real content so you can compare them in a browser
- **Design system:** tokens on `:root`, a three-font system, one accent colour, mobile-first layout, and a library of proven component patterns (before/after cards, count-up stats, testimonial marquees, list rows, sister-brand cards and more)
- **Automated audit** (`scripts/audit.mjs`), which drives headless Chrome at desktop and a true 390px phone width and reports:
  - accessibility violations against WCAG 2.2 AA (via axe-core), in light and dark themes
  - sideways scrolling, small tap targets, tiny text, broken or stretched images, console errors
  - missing titles, descriptions, Open Graph previews, favicons, skip links and landmarks
  - leftover placeholder text, dead links and lines ending in a lone word
  - published email addresses, phone numbers and documents, so you can confirm they're meant to be public
  - plus full-page screenshots and a prioritised report (Must fix, Should fix, Ask the owner, Notes)
- **Privacy check before publishing:** asks about every contact detail and downloadable document (CVs often contain more than you want public)
- **Careful deploys:** asks before each one, then verifies the live site and explains how to roll back

## Trigger phrases

> "my website looks dated", "redesign my site", "build a landing page for my app", "give me some design ideas for my portfolio", "is my site accessible?", "check my site on mobile", "add a blog page to my site"

## Installing

**Claude Code (recommended, so the audit script can run):**

1. Copy this folder to `~/.claude/skills/website-design/`
2. Claude will use it automatically for website work

**Claude.ai:**

1. Download this folder (`website-design/`)
2. Go to **Settings → Capabilities → Skills** in Claude.ai
3. Upload the folder
4. The process and design guidance work everywhere; the audit script needs a machine with Node and Chrome

## Running the audit yourself

Needs Node 22+ and Google Chrome or Chromium (set `CHROME_PATH` if Chrome isn't in a standard location).

```bash
node website-design/scripts/audit.mjs ./my-site --pages /,/about --out ./audit
node website-design/scripts/audit.mjs https://example.com --pages /,/blog --out ./audit --external
```

A folder is served locally (with `/about` mapped to `about.html`, like Netlify). Use `--no-axe` when offline, and `--external` to also check outbound links. The script exits with code 1 if anything is in "Must fix", so it can run in CI.

## Author

Built by [Dan Ashby](https://www.linkedin.com/in/dan-ashby), Engineering Leader and framework builder.
