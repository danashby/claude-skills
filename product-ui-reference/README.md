# Product UI Reference Skill

A Claude skill for building a UI design reference: one self-contained HTML page with a clickable prototype of every screen, notes for each screen tied to requirement and user story IDs, design tokens and key behaviours. Stakeholders click through it, developers build from it, and testers use its exact messages. Part of a set of four product documentation skills: [Product Requirements](../product-requirements/), [Product Spec](../product-spec/), [Product UI Reference](../product-ui-reference/) and [Product Docs Review](../product-docs-review/).

## What it does

- **Screen inventory from the requirements:** every main view, form, empty and error state, confirmation and settings screen, so nothing is designed in isolation
- **Clickable prototype with real content:** realistic sample data and the exact wording the product will show, in a device frame with buttons to move between screens
- **Two themes, kept separate:** the page follows the viewer's light or dark mode, while the prototype switches between the product's own light and dark themes
- **Screen notes:** each screen's purpose, behaviour, states and the requirement and story IDs it covers
- **Design tokens and key behaviours:** colours with light and dark values, the non-visual rules a developer needs, and open questions shown where they affect the UI
- **Automated checks** (`scripts/check-page.cjs`), using Playwright and axe-core, which report:
  - external stylesheets, fonts and scripts that a sandboxed viewer would block
  - colour contrast failures (WCAG 2 AA) on every screen, in both prototype themes and both page themes
  - sideways scrolling at desktop and phone widths
  - screen buttons that lead nowhere

## Trigger phrases

> "make clickable wireframes from the requirements", "design the screens for this app", "I need a prototype the client can click through", "update the UI reference to match what we built"

## Installing

**Claude Code (recommended, so the checker can run):** copy this folder to `~/.claude/skills/product-ui-reference/`.

**Claude.ai:** download this folder, go to **Settings → Capabilities → Skills**, and upload it. The checker needs a machine with Node.

## Running the checker yourself

```bash
npm install --no-save playwright axe-core && npx playwright install chromium
node product-ui-reference/scripts/check-page.cjs path/to/ui-reference.html
```

It exits with code 1 if it finds any problem.

## Author

Built by [Dan Ashby](https://www.linkedin.com/in/dan-ashby), Engineering Leader and framework builder.
