# Product Requirements Skill

A Claude skill for writing and maintaining a product requirements document that stakeholders can review and sign off, and that developers and testers can trace their work back to. Part of a set of four product documentation skills: [Product Requirements](../product-requirements/), [Product Spec](../product-spec/), [Product UI Reference](../product-ui-reference/) and [Product Docs Review](../product-docs-review/).

## What it does

- **Asks the right questions first:** who reads the document, whether it describes a plan or something already built, what has been decided and what is still unknown
- **Numbered, testable requirements:** functional and non-functional requirements with permanent IDs (`FR-01`, `NFR-01`, plus prefixes such as `SAFE-` or `PRIV-` for safety and privacy) and MoSCoW priorities, each specific enough to test
- **The supporting sections reviewers look for:** assumptions with a status, a storage and data model, out of scope with reasons, key risks, open questions with named owners, and next steps
- **Traceability:** a table mapping each user story in the product spec to the requirements it covers, so gaps are visible before sign-off
- **Keeps IDs stable when updating:** decisions from meetings land as new or changed requirements, answered questions are marked resolved rather than deleted, and nothing is renumbered
- **Framing for the audience:** plan framing (future tense, no build status, no test results) or an as-built record with a status per requirement, and no prices or sensitive details unless the reader should see them

## Trigger phrases

> "write the requirements for this", "we need a requirements doc for the client to sign off", "update the requirements with what we agreed in the meeting", "what should this app do?", "turn these notes into FRs and NFRs"

## Installing

**Claude Code:** copy this folder to `~/.claude/skills/product-requirements/`.

**Claude.ai:** download this folder, go to **Settings → Capabilities → Skills**, and upload it.

`references/template.md` holds the full section-by-section template with example rows.

## Author

Built by [Dan Ashby](https://www.linkedin.com/in/dan-ashby), Engineering Leader and framework builder.
