---
name: product-requirements
description: Write or update a product requirements document for a software product, app, browser extension or internal tool - numbered functional and non-functional requirements with priorities, assumptions with status, data/storage model, out of scope, key risks, open questions with owners, next steps, and a traceability table to user stories. Use this whenever someone wants requirements written, a "requirements doc", "FRs and NFRs", "what should this thing do", a scope or sign-off document for stakeholders or a client, or wants an existing requirements doc brought up to date with what was decided or built, even if they never say "requirements". Works alongside product-spec (user stories, architecture) and product-ui-reference (screens), and product-docs-review checks them against each other.
---

# Product Requirements

A requirements document is the contract for what a product must do. People sign it off, developers build from it, testers trace to it, and later documents (the product spec's user stories, the UI reference's screens, the test report) all point back at its IDs. So the IDs, the wording and the open questions matter more than the prose.

## Before writing

Work out these four things first, from the conversation, any brief or existing files, and the codebase if there is one. Ask only for what you cannot find.

1. **Who reads it and why.** A sign-off document for an NHS trust, a client brief and an internal build checklist read differently. The audience decides the tone, how much technical detail goes in, and what must stay out (see "Framing" below).
2. **Plan or record.** Is this describing something to be built (a plan for approval) or something already built (an as-built record)? This decides tense and whether there is a Status column. If the product exists but the readers must not know yet, write it as a plan.
3. **What is already decided.** Decisions from conversations, emails and earlier versions. Each decision becomes a requirement, an assumption, or a resolved open question, never a loose sentence.
4. **What is unknown.** Every unknown becomes an open question with an owner. An open question is far more useful than a guess written as a requirement.

## Format

Default to a Claude Doc (via the docs connector) for a document stakeholders will read, comment on and sign off, because they can comment inline and you can edit it in place without losing their changes. If the product has a repository, also keep a Markdown copy at `docs/requirements.md` as the internal record. If the user asks for Word, use the docx skill.

When the doc already exists, read it before changing it, and read only what changed since your last edit. People edit these documents between your turns. Their edits win: if a block you meant to change now holds their words, work with their version, and tell them what you kept.

## Structure

Use the section order in `references/template.md`, which has the exact columns and example rows. In short:

1. Title and a one-paragraph **Product Summary**: what it is, who uses it, where data lives.
2. **Assumptions & Constraints**: numbered A1, A2... with a Status column ("To confirm with X", "By design", "Unchanged").
3. **Functional Requirements**: grouped by area (3.1, 3.2...), each table `ID | Requirement | Priority` (plus `Status` for an as-built record).
4. **Non-Functional Requirements**: security and information governance, compatibility, performance, usability and accessibility. Use a `Comments` column for who must confirm or action each one.
5. **User Story Traceability**: which user story covers which requirement (once the product spec exists).
6. **Storage / Data Model**: what is stored where, how long, and what clears it.
7. **Out of Scope**: each item with a one-line reason.
8. **Key Risks**: `Risk | Likelihood | Impact | Mitigation`.
9. **Open Questions & Remaining Decisions**: `Ref | Question | Owner | Impact if unresolved`.
10. **Suggested Next Steps**: numbered, each with a bold label.

Put a delivery plan or costs in the product spec, not here. A requirements doc that carries prices tends to stall sign-off on the money.

## Writing requirements

- **IDs are permanent.** `FR-01`, `NFR-01`, plus a prefix per family added later (e.g. `LIC-01` for licensing, `SAFE-01` for patient safety). Never renumber after the doc has been shared or tests reference it: add new IDs, and mark retired ones "Superseded" rather than reusing the number. Gaps in numbering are fine.
- **One testable behaviour per requirement**, written as "The tool must..." or "Users must be able to...". If a tester could not write a pass/fail check for it, it is not specific enough. Include the numbers that make it testable: limits (15 MB), timings (within 200 ms), counts (up to 500 items).
- **Priority**: Must Have, Should Have, Could Have. Most of a V1 is Must Have; say so plainly.
- **Safety and privacy requirements get their own IDs.** Anything that protects users, patients or data (no network calls, nothing identifiable in URLs, one patient per report) is a requirement in its own right, because assessors (DPIA, DTAC, security reviews) look for it by ID.
- **Cross-reference** related IDs and open questions inside the text ("see OQ-08", "covered by LIC-05").
- **Open questions** name a real owner (a person or team) and say what happens if nobody answers. Mark answered ones "RESOLVED:" with the answer rather than deleting them, so the history of decisions stays visible.

## Framing

The audience decides what the document may reveal. Before sharing, check:

- **Plan framing** (pre-build or pre-approval): future tense ("will", "must"), no build status, no version numbers of the software, no test results or "measured" timings, no references to test reports or code. A status like "Done" only for the requirements work itself.
- **As-built framing**: a Status column per requirement ("Built", "Awaiting X", "Not built") and links to the test report.
- **Commercial sensitivity**: no prices unless the reader is meant to see them; no private keys, credentials, internal URLs or personal data anywhere in the doc.

`product-docs-review` has a scanner for build-status leakage if you need to check a long doc.

## Writing style

Plain, direct sentences. Short table cells. No em-dashes (use a comma, colon or full stop), and no "it isn't X, it's Y" constructions: state the positive. British spelling for UK clients (licence, organisation, colour). These rules apply to the doc text and to any chat message you draft about it.

## Before handing over

- Every FR has a priority, every open question an owner, every assumption a status.
- IDs are unique and none were renumbered.
- The traceability table (if the spec exists) covers every functional requirement; flag any requirement with no story.
- Framing matches the audience (re-read the title block, statuses and comments for build leakage).
- Tell the user, in one line, who you understood the reader to be, then what changed and any decisions only they can make (names, prices, owners).
