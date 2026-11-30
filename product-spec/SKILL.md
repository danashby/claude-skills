---
name: product-spec
description: Write or update a product specification document (Word .docx, built by a script) for a software product - mission and value proposition, target users, architecture and data flow, storage, integrations, permissions, user stories with testable acceptance criteria, technical notes, roadmap, delivery plan and commercial model, open questions. Use this whenever someone wants a product spec, "spec doc", "PSD", user stories and acceptance criteria, an architecture overview for stakeholders, a delivery plan or estimate in a formal document, or wants an existing spec brought in line with the requirements or with what was built. Pairs with product-requirements (the spec's stories trace to its requirement IDs) and product-ui-reference; product-docs-review checks them against each other.
---

# Product Specification

The product spec explains how the product will meet its requirements: who it is for, how it is built, the user stories with acceptance criteria, and the plan to deliver it. It is usually the most formal document a stakeholder receives, so it is a Word file with a cover page, built by a script so it can be regenerated after every change.

## Inputs

Read these first, because the spec has to agree with them:

- **The requirements document** (Claude Doc, `docs/requirements.md`, or whatever exists). The spec reuses its assumption IDs, open question refs and wording. If there are no requirements yet, suggest writing them first with `product-requirements`; a spec without requirements has nothing to trace to.
- **The codebase**, if one exists: architecture, storage, libraries and permissions in the spec must match what the code does (or will do).
- **Decisions in the conversation**: pricing model, support terms, scope cuts.

Then settle the same two questions as for requirements: who reads it, and whether it is a plan or an as-built record. Plan framing means future tense, story status "Planned for V1", no measured results, no build version numbers.

## Building the document

1. Copy `scripts/docx-style.mjs` and `scripts/spec-template.mjs` into the project, as `docs/source/docx-style.mjs` and `docs/source/product-spec.mjs`. The style module holds the house look (Arial, navy headings, navy table headers, A4); the template has every section with placeholders.
2. Make sure the `docx` npm package is available (`npm install --save-dev docx` in the project).
3. Fill in the content in `product-spec.mjs`, section by section (guidance in `references/sections.md`).
4. Run `node docs/source/product-spec.mjs` to write `docs/product-spec.docx`.
5. Check the result: unzip `word/document.xml` and search the text for placeholders (`[`), leftover framing words, and the requirement IDs you expect. If LibreOffice or Quick Look is available, render the first pages and look at them.

Edit the script, never the .docx. The script is the source; the Word file is output. If the user edits the Word file by hand, ask them to tell you the changes so you can carry them into the script, otherwise the next regeneration loses them.

If a `~$product-spec.docx` lock file exists, the document is open in Word. Regenerate anyway, but tell the user to close and reopen it, and not to save the old window over the new file.

## User stories

User stories are the heart of the spec and the part most worth getting right.

- One story per coherent user goal: `US-01`, `US-02`... Numbers are permanent once shared.
- **Statement**: "As a [user], I want to [goal], so that [benefit]." Name a real user type from the Target Users table.
- **Acceptance criteria**: observable, testable behaviours, including the numbers from the requirements (limits, timings) and what happens on failure. A tester should be able to turn each criterion into a check. Include the small details from the requirements (formats, limits, error messages): they are what testers and developers miss.
- **Status**: "Planned for V1" for a plan, adding any dependency ("Depends on the RIO page structure (OQ-01)"). For an as-built record: "Built and tested", "Built. [caveat]".
- **Coverage**: every functional requirement must be covered by at least one story. After drafting, map each story to the requirement IDs it covers and check for orphans in both directions (a requirement with no story, a story with no requirement). Requirements that are pure constraints (most NFRs) are covered by the architecture, governance and testing sections instead.
- The mapping table itself goes in the **requirements doc** ("User Story Traceability"), so the reader who signs off requirements can see coverage. Give the user the table, or add it with `product-requirements`.

## Keeping it aligned

The spec repeats some content from the requirements doc: assumptions, open questions, storage model, scope. Copy them across with the same IDs and wording, and when one changes, change both. `product-docs-review` checks this.

Things that belong in the spec and not the requirements: the delivery plan (effort, status per work item) and the commercial model. Leave prices out until they are agreed and the reader is meant to see them.

## Writing style

Same rules as the requirements: plain sentences, no em-dashes (use a comma, colon or full stop), no "it isn't X, it's Y" constructions, British spelling for UK clients. Keep table cells short; put explanation in a sentence under the table.

## Before handing over

- Regenerate the .docx and confirm it opens (the XML parses) and has no `[placeholder]` text.
- Every functional requirement is covered by a story; report any gaps.
- Assumptions and open questions match the requirements doc exactly.
- Framing matches the audience.
- Tell the user, in one line, who you understood the reader to be; then what changed, where the file is, and anything they must decide (prices, names, dates).
