# Product Spec: Section Guidance

What each section of `spec-template.mjs` should contain, with the questions that make it good.

## 1. Product Overview

- **Mission**: one sentence, the change the product makes. Italic. No product features.
- **Value proposition**: three rows. *Why is this important?* is the problem and its cost today in the users' own terms (time, errors, risk). *What is the product?* says what it is and where data lives. *The outcome?* names who benefits and how.
- **Target users**: each user type with their primary use. These names are reused in every user story.

## 2. Architecture Overview

Written for a technical reviewer or assessor, but readable by a manager.

- **Deployment model**: what it is (web app, browser extension, mobile app), where it runs, what it integrates with and at what level, what infrastructure is needed, how it is installed or rolled out.
- **Data flow**: a numbered table of user actions and where the data goes at each step. End with what never leaves the device or system.
- **Storage model**: same table as the requirements doc.
- **Integration points**: each external system and the type of connection (read-only page access, file import, API, CSV export).
- **Assumptions**: copy from the requirements, same IDs.
- **Permissions and security**: every permission, account or network access the product needs, and why, and how it is limited. Information governance reviewers go straight here.

## 3. User Stories

See the SKILL.md section. Order stories in the user's journey: capture, organise, review, output, manage, settings, then cross-cutting (licensing, privacy and safety, updates). Typical cross-cutting stories that are easy to forget: behaviour when unlicensed or signed out, what happens on update while in use, recovery after a crash, destructive-action confirmations.

## 4. Technical Implementation Notes

- **Components**: one bullet each, saying what it does and any important limit on it ("stays inactive until the side panel is open").
- **Hardest technical area**: the part most likely to go wrong (PDF text extraction, offline sync, integration with a legacy system). Say how it will work and name the risk.
- **Key libraries**: purpose and a note on why that one (size, licence, security settings).
- **Security and information governance**: which assessments apply (DPIA, DTAC, DSP Toolkit, penetration test) and who leads each.
- **Testing**: types of testing, environments and devices, and how tests trace to requirement IDs. Accessibility target (WCAG 2.2 AA) and keyboard-only use.

## 5. Roadmap

V1 scope in one cell; later phases as candidates "to be agreed". Do not promise features the requirements put out of scope; mention them as "only if required" with the reason.

## 6. Delivery Plan & Commercial Model

- **Delivery plan**: work items with estimated days and status. "Requirements & Design" can be "Done" when these documents are the deliverable.
- **Commercial model**: the proposed basis (one-off licence with a support period, day rate, subscription), what is included, what happens after the included period. Leave prices out until agreed.

## 7. Open Questions

Copied from the requirements doc: same refs, owners and wording. Highlight the ones that block delivery.
