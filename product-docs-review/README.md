# Product Docs Review Skill

A Claude skill for checking a set of product documents before they are shared: that they agree with each other, cover every requirement, match what was actually built, and reveal nothing the reader should not see. Then it fixes what it finds, with your agreement. Part of a set of four product documentation skills: [Product Requirements](../product-requirements/), [Product Spec](../product-spec/), [Product UI Reference](../product-ui-reference/) and [Product Docs Review](../product-docs-review/).

## What it does

- **Exposure first:** credentials, internal addresses, personal data, prices the reader should not see, and wording that reveals a product is already built when the documents are framed as a plan
- **Contradictions between documents:** scope, limits, names, open questions, assumptions and storage stated differently in different places
- **Contradictions with the product:** features, storage, permissions, network behaviour, UI messages and design tokens that no longer match the code
- **Traceability:** every requirement covered by a user story and a screen, with the small details (limits, formats, error messages) carried into acceptance criteria
- **Stale references and exports:** section numbers that moved, and PDF or Word exports older than their source
- **Report, then fix:** findings grouped by severity, fixes made in each document's source, and decisions only you can make asked as questions
- **Scanner** (`scripts/scan_docs.py`) for the mechanical checks across Markdown, HTML and Word files:
  - IDs used in one document but missing from another that uses the same family
  - IDs defined twice, and functional requirements missing from the traceability table
  - leftover placeholders, em-dashes and "isn't X, it's Y" constructions
  - with `--plan`, build and test wording in documents framed as a plan

## Trigger phrases

> "check these docs before I send them", "are the requirements and spec consistent?", "does the requirements doc still match the code?", "do all my requirements map to user stories?", "make sure the docs are up to date"

## Installing

**Claude Code (recommended, so the scanner can run):** copy this folder to `~/.claude/skills/product-docs-review/`.

**Claude.ai:** download this folder, go to **Settings → Capabilities → Skills**, and upload it. The scanner needs Python 3.

## Running the scanner yourself

```bash
python3 product-docs-review/scripts/scan_docs.py --plan docs/requirements.md docs/product-spec.docx
```

It lists candidates only: read each one in context before changing anything.

## Author

Built by [Dan Ashby](https://www.linkedin.com/in/dan-ashby), Engineering Leader and framework builder.
