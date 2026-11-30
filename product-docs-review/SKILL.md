---
name: product-docs-review
description: Review a set of product documents (requirements, product spec, UI reference, guides, and the code if it exists) for consistency, traceability, framing and readiness to share - matching IDs and open questions across documents, every requirement covered by a user story and a screen, documents agreeing with what was built, nothing revealing what the audience should not see, house style - then fix what is found. Use this whenever someone asks to check, audit, tidy, align or "make sure the docs are up to date", is about to share or send product documents to a client or stakeholder, asks whether requirements map to user stories, or has just changed the product or one document and the others may now disagree. Also use before exporting any of these documents to PDF or Word for sending.
---

# Product Docs Review

Product documents drift. A decision lands in one document and not the others, the code moves on, an open question gets answered in a chat, and a phrase written for the team ends up in front of a client. This review finds that drift before someone else does, then fixes it with the user's agreement.

## Gather

1. **Find every document** in play: requirements (Claude Doc, Markdown), product spec (Word and its generator script), UI reference (artifact HTML), guides, run-books, test reports, exported PDFs. Ask which version is the one being shared if there are copies (for example, an internal as-built Markdown file and a shared Claude Doc).
2. **Read the latest versions.** For a Claude Doc, read it fresh: people edit between sessions. For a Word file, read its generator script if one exists, since that is the source.
3. **Establish the audience and framing** for each document being shared: who reads it, plan or as-built, what they must not see (build status, prices, internal names, personal data).
4. If there is code, note the facts the documents describe: storage, permissions, network calls, version, screen list, messages, design tokens.

## Run the scanner

```bash
python3 ~/.claude/skills/product-docs-review/scripts/scan_docs.py [--plan] doc1 doc2 ...
```

It reads Markdown, HTML and Word files and lists candidates: IDs that appear in one document but not another of the same family, IDs defined twice, functional requirements missing from the traceability table, leftover placeholders, em-dashes and "isn't X, it's Y" constructions, and (with `--plan`) wording that reveals the product is built. For a Claude Doc, export it to Markdown first (docs `export` tool) and scan the file.

The scanner only finds candidates. Read each hit in context: an ID missing from the spec may be deliberate (most non-functional requirements live only in the requirements doc), and "measured" may be fine in an as-built record.

## Check by reading

The scanner cannot judge meaning. Read for these, in this order, because the first ones cause the most damage when shared:

1. **Exposure.** Private keys, credentials, internal URLs, personal or patient data (including in screenshots), prices or commercial terms the reader should not see, and anything revealing the product is built when the framing is a plan (cover lines, version badges, "as built", status columns, test report links, measured results).
2. **Contradictions between documents.** The same fact stated differently: scope (which sites, which users), licensing (per team or per organisation), limits and numbers, names (product renamed?), people's names and spellings, open question wording and owners, assumption statuses, storage table.
3. **Contradictions with the product.** If code exists: features described but not built or built but not described, storage and permissions, network behaviour, exact UI messages, design tokens in the UI reference against the code's tokens.
4. **Traceability.** Every functional requirement covered by a user story; every story pointing at requirements; every user-facing requirement shown on a UI reference screen. Small details in a requirement (limits, formats, error messages) should appear in the story's acceptance criteria.
5. **Section references.** "See section 7" after sections were renumbered or removed.
6. **Stale copies.** Exported PDFs or Word files older than their source. Say which need re-exporting.
7. **Style.** Plain language, no em-dashes, no "isn't X, it's Y", consistent spelling (British for UK clients), one name for each thing.

## Report, then fix

Report first, grouped by severity: exposure, contradictions, traceability gaps, then small fixes. Each finding names the document, the place, and the proposed fix. Keep it short; a table works well.

Then fix what the user agrees to, in the source of each document:

- **Claude Doc**: read what changed since your last read, then make targeted edits (find-and-replace wording, guarded block edits). If the user edited a passage since you read it, their version wins; work with it and say what you kept. Never rewrite a whole section to change a sentence.
- **Word from a generator**: edit the script and regenerate. Warn if the file is open (a `~$` lock file exists).
- **Artifact**: edit the local HTML, run the `product-ui-reference` checker, republish to the same URL (reading the live version first).
- **Markdown in a repo**: edit, and leave committing to the user unless asked.

Decisions only the user can make (names, prices, which version is right, whether to remove a section) are questions, not fixes. Ask them together at the end.

## Before handing over

- Rerun the scanner on the fixed documents and confirm the remaining hits are deliberate.
- List what was fixed, what was left and why, and which exports need regenerating.
- Name, in one line, the audience you checked the documents against.
