# Requirements Document Template

Copy this structure. Replace the example rows (taken from a browser extension for NHS clinicians) with the real ones; keep the columns. Delete any section that genuinely does not apply, but think twice before dropping Risks or Open Questions: an empty one usually means nobody has looked yet.

---

# Requirements: [Product Name], [One-line Description]

## 1. Product Summary

One paragraph: what the product is, where it runs, who uses it, what they get out of it, and where the data lives.

> A Chrome/Edge browser extension that runs on top of web pages within the trust's domain, including the RIO EPR web interface, enabling clinicians, researchers and public health analysts to highlight, tag and export structured data, including text from PDFs and Word documents. Tagged extractions are accumulated in a live session grid and exported to Excel, Word or a Power BI-compatible CSV. All data stays on the user's device.

## 2. Assumptions & Constraints

| # | Assumption | Status |
|---|---|---|
| A1 | RIO at the trust is a web application accessed via Chrome or Edge on managed devices | To confirm with [owner] |
| A2 | No patient data will be stored in any third-party cloud; all processing is local | By design (PRIV-04) |
| A3 | V1 is not a medical device (decision support only) and will be assessed against DTAC accordingly | Unchanged |

## 3. Functional Requirements

One subsection per area of the product. Typical areas: capture/input, organising (tags, categories), session or workflow, each export or output, templates, UI modes, settings, destructive-action confirmations, recovery, system-specific integrations, then a final subsection for licensing, privacy, safety and other cross-cutting requirements.

### 3.1 [Area, e.g. Text Selection & Capture]

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | The tool must allow a user to select and capture any text from a web page covered by the trust's licence (LIC-05) | Must Have |
| FR-02 | The tool must allow text extraction from PDFs. Scanned (image-only) PDFs are detected and the user is told they cannot be read | Must Have |

For an as-built record, add a fourth column, `Status`: "Built", "Built. [caveat]", "Awaiting [owner] (OQ-xx)", "Not built".

### 3.x [Cross-cutting: Licensing, Privacy and Safety]

| ID | Requirement | Priority |
|----|-------------|----------|
| PRIV-01 | The tool must read nothing from a page unless its side panel is open | Must Have |
| SAFE-01 | When a session holds data for several patients, the report screen must ask which patient the letter is for and include only that patient's data | Must Have |

## 4. Non-Functional Requirements

### 4.1 Security & Information Governance

| ID | Requirement | Comments |
|----|-------------|----------|
| NFR-01 | The tool must comply with NHS DSP Toolkit requirements relevant to a clinical data tool | Awaiting [owner] to confirm |
| NFR-02 | No patient-identifiable data may be transmitted to or stored in any third-party system | The tool will make no network requests |

### 4.2 Compatibility & Environment
### 4.3 Performance & Reliability
(timings and volumes, e.g. "Tagging UI must appear within 200 ms of a selection")
### 4.4 Usability & Accessibility
(WCAG level, keyboard-only use, training needs)

## 5. User Story Traceability

Every functional requirement is covered by at least one user story in the product specification. Non-functional requirements not listed are constraints, covered by the specification's architecture, governance and testing sections.

| User story | Title | Requirements covered |
| --- | --- | --- |
| US-01 | Text Selection from Web Pages and Documents | FR-01, FR-02, FR-03, NFR-12 |
| US-02 | Tagging & Categorisation | FR-06, FR-07, FR-08, FR-09 |

If the spec does not exist yet, keep the heading with one line: "To be completed once the user stories in the product specification are agreed."

## 6. Storage / Data Model

| Data | Where | Persistence | Cleared by |
|------|-------|-------------|------------|
| Tag categories | Local browser storage | Permanent | Deleting categories, or Reset all data |
| Session data | Local browser storage | Until cleared | Clear session, or Reset all data |

Follow with one or two sentences on limits, and what uninstalling does.

## 7. Out of Scope for V1

- **OCR for scanned PDFs**: detected but not read; pending OQ-02
- **Audit logging**: would mean storing data off the device, which changes the privacy position

## 8. Key Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Page structure changes after a system update, breaking detection | Medium | Medium | System-specific code isolated in one place; if detection fails the field is left blank, so the core workflow keeps working |

## 9. Open Questions & Remaining Decisions

| Ref | Question | Owner | Impact if unresolved |
|-----|----------|-------|----------------------|
| OQ-01 | Which page elements hold the patient identifier? | [Org] Digital / [Supplier] | Patient ID is entered by hand |
| OQ-02 | RESOLVED: each clinician uploads their own letter template | [Person] | Resolved |

## 10. Suggested Next Steps

1. **Review and approve requirements**: [stakeholders] to review and sign off.
2. **Technical answers needed**: OQ-01, OQ-08, and access to a test environment.
3. **[Assessment] pre-assessment**: confirm whether needed and start early.
