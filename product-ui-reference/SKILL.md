---
name: product-ui-reference
description: Build a UI design reference for a software product - a single HTML page with a clickable prototype of every screen (in the product's light and dark themes), screen-by-screen implementation notes tied to requirement and user story IDs, design tokens, and key behaviours - published as an artifact so stakeholders and developers share one source of truth for the interface. Use this whenever someone wants wireframes, mockups, a clickable prototype, UI designs or a design reference for an app, extension or tool, wants screens designed from requirements, or wants an existing UI reference brought in line with the requirements or the built product. Pairs with product-requirements and product-spec; product-docs-review checks them against each other.
---

# Product UI Reference

The UI reference shows what every screen looks like and how it behaves, and ties each screen back to the requirements. Stakeholders click through it instead of imagining screens from text; developers build from its notes and tokens; testers use its exact messages. It is one self-contained HTML page, published as an artifact.

## Inputs

- **Requirements and user stories** (from `product-requirements` and `product-spec`). Every screen must trace to them, and every user-facing requirement must appear on some screen. If they do not exist yet, gather the screen list from the user and say the reference will need re-checking once requirements exist.
- **The product's real design tokens**, if there is code: read its CSS variables or theme file, so the prototype's colours match what users will see. If there is no code, define tokens here and the code adopts them later.
- **Audience and framing**: the same plan-versus-as-built choice as the other documents. A reference for stakeholders who must not know the product is built says "design reference", never "as built" or a software version.

## Building the page

1. Load the `artifact-design` skill before writing, since the page is published as an artifact and must follow its page contract (title, theming, CDN rules, phone width).
2. Start from `assets/ui-reference-template.html`. It has the sections, a screen switcher, a prototype theme switch, page-level light and dark tokens, and inline SVG icons.
3. **Screen inventory first.** List every screen and state from the requirements: main views, forms, each error and empty state, confirmations, settings, first-run and recovery screens, anything licence- or permission-dependent. One nav button per screen.
4. **Mock each screen with real content.** Realistic sample data (names, numbers, messages) in the product's domain, never lorem ipsum. Use the exact wording the product will show for buttons, hints and errors; requirements that quote a message must match it word for word.
5. **Screen documentation cards**, one per screen: what it is for, each element's behaviour, empty and error states, and the requirement and story IDs it covers (`FR-06, FR-07 · US-02`).
6. **Design tokens table**: each token's light and dark value and its use.
7. **Key behaviours**: the non-visual rules a developer needs (when things save, what clears what, timing limits), with open questions as callouts that say what the UI does until they are answered.

## Two themes, two layers

The page has its own light and dark tokens (it renders in the viewer's theme), and the prototype inside it has the product's tokens, switched independently with the prototype theme buttons. Keep the layers separate: page colours come from `--page`/`--ink` tokens, mock colours from `--app-*` tokens. Mixing them is how a mock ends up unreadable in one theme.

## Checks before publishing

Run the bundled checker (from a directory where `playwright` and `axe-core` are installed, for example the project):

```bash
node ~/.claude/skills/product-ui-reference/scripts/check-page.cjs path/to/ui-reference.html
```

It reports:

- **External resources.** The artifact viewer blocks external stylesheets and fonts other than Google Fonts, so icon fonts from a CDN show as blank squares. Use the inline SVG icons, or inline the font as a data URI with only the glyphs used.
- **Colour contrast** (WCAG 2 AA) on every screen, in both prototype themes, with the page in light and dark. It finds the screens through the template's `data-screen` buttons and the themes through the `data-theme-set` buttons, so keep those attributes if you change the markup. Header text, badges and buttons on coloured backgrounds are the usual failures.
- **Sideways scrolling** at desktop and phone widths.
- **Screen buttons with no matching screen.**

Fix every problem before publishing. Then look at a few screens yourself in each theme (a Playwright screenshot is enough): the checker measures contrast, not whether a screen makes sense. If the page has no `<meta charset>` and is opened as a file, symbols like `·` turn into garbage, so keep the template's charset line when publishing it as a file.

Then publish with the Artifact tool, with a one-sentence description. When republishing to an existing artifact, read the live version first, because someone may have changed it.

## Keeping it aligned

When requirements or the product change, update the reference in the same pass: new screens, renamed elements, changed messages, new IDs on the cards, token changes. `product-docs-review` checks the reference against the requirements, spec and code.

## Writing style

Notes and labels follow the same rules as the other documents: plain words, no em-dashes, no "it isn't X, it's Y" constructions, British spelling for UK clients. UI copy in the mocks follows the product's own voice.

## Before handing over

- The checker reports no problems, and you have looked at the prototype in both product themes.
- Every user-facing requirement appears on a screen card; list any that do not.
- Framing matches the audience (title, badge, intro text, notes).
- Tell the user, in one line, who you understood the reader to be; then give the link, say it is private until they share it, and note anything unresolved.
