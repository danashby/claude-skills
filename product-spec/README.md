# Product Spec Skill

A Claude skill for writing a professional product specification as a Word document, built by a script so it can be regenerated whenever the requirements change. Part of a set of four product documentation skills: [Product Requirements](../product-requirements/), [Product Spec](../product-spec/), [Product UI Reference](../product-ui-reference/) and [Product Docs Review](../product-docs-review/).

## What it does

- **A complete specification:** mission and value proposition, target users, architecture and data flow, storage, integrations, permissions and security, technical notes, roadmap, delivery plan and commercial model, and open questions
- **User stories with testable acceptance criteria:** "As a... I want... so that...", with the limits, timings and error messages from the requirements, and a status per story
- **Coverage checked both ways:** every functional requirement covered by a story, every story pointing at requirements, with gaps reported
- **Stays in line with the requirements:** assumptions, open questions and the storage model are carried across with the same IDs and wording
- **Word output from a script:** `scripts/spec-template.mjs` has every section ready to fill in, and `scripts/docx-style.mjs` gives a consistent look (cover page, navy headings and table headers, A4). Edit the script, run it, and the .docx is rebuilt
- **Framing for the audience:** a plan for sign-off or an as-built record, with prices left out until they are agreed

## Trigger phrases

> "write the product spec", "we need user stories and acceptance criteria", "turn the requirements into a spec for the client", "do all my requirements map to user stories?", "update the spec to match what we built"

## Installing

**Claude Code (recommended, so the generator can run):** copy this folder to `~/.claude/skills/product-spec/`.

**Claude.ai:** download this folder, go to **Settings → Capabilities → Skills**, and upload it. Generating the Word file needs Node.

## Generating a spec yourself

```bash
mkdir -p docs/source
cp product-spec/scripts/docx-style.mjs docs/source/
cp product-spec/scripts/spec-template.mjs docs/source/product-spec.mjs
npm install --save-dev docx
# fill in docs/source/product-spec.mjs, then:
node docs/source/product-spec.mjs   # writes docs/product-spec.docx
```

## Author

Built by [Dan Ashby](https://www.linkedin.com/in/dan-ashby), Engineering Leader and framework builder.
