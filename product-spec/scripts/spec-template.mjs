// Product specification generator. Copy this file and docx-style.mjs into the project
// (e.g. docs/source/), fill in the content below, then run:
//   node docs/source/product-spec.mjs
// It writes docs/product-spec.docx next to the source folder. Needs the `docx` npm package
// (npm install --save-dev docx). Edit this script, never the .docx, so the spec can be rebuilt.
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Packer } from 'docx';
import { bullet, cover, h1, h2, labelTable, makeDocument, p, spacer, story, table } from './docx-style.mjs';

const PRODUCT = '[Product]';
const VERSION = '0.1';
const DATE = '[Month Year]';
const AUTHOR = '[Author]';

// ---------- content ----------

const coverPage = cover('Product Specification Document', '[One-line description]', [
  ['Version', `${VERSION} - Draft for review and sign-off`],
  ['Date', DATE],
  ['Prepared by', AUTHOR],
  ['Stakeholders', '[Organisation (names)]  |  [Organisation (names)]'],
], PRODUCT);

const overview = [
  h1('1. Product Overview'),
  h2('1.1 Mission'),
  p('[One sentence: the change this product makes in the world.]', { italics: true }),
  spacer(),
  h2('1.2 Value Proposition'),
  labelTable([
    ['Why is this important?', '[The problem, in the users\' terms, and its cost today.]'],
    ['What is the product?', '[What it is, where it runs, what users do with it.]', '[Where the data lives.]'],
    ['The outcome?', '[What improves, for whom.]'],
  ]),
  spacer(),
  h2('1.3 Target Users'),
  table(['User', 'Primary Use'], [
    ['[User type]', '[What they use it for]'],
  ], [0.35, 0.65]),
];

const architecture = [
  h1('2. Architecture Overview'),
  h2('2.1 Deployment Model'),
  p('[What it is technically, where it runs, what it does not integrate with, what infrastructure it needs (or not), and how it is deployed.]'),
  h2('2.2 Data Flow'),
  table(['#', 'Action', 'Where data lives'], [
    ['1', '[User action]', '[Storage location and lifetime]'],
  ], [0.06, 0.54, 0.4]),
  p('[One paragraph on what never leaves the device or system boundary.]'),
  h2('2.3 Storage Model'),
  table(['Data', 'Where', 'Persistence', 'Cleared by'], [
    ['[Data]', '[Where]', '[Permanent / Until cleared]', '[What clears it]'],
  ], [0.28, 0.22, 0.17, 0.33]),
  h2('2.4 Integration Points'),
  table(['System', 'Integration Type'], [
    ['[System]', '[How the product connects to it, read-only or not]'],
  ], [0.32, 0.68]),
  h2('2.5 Assumptions & Constraints'),
  p('[Copy the assumptions table from the requirements document, same IDs and statuses.]'),
  table(['Ref', 'Assumption', 'Status'], [
    ['A1', '[Assumption]', '[Status]'],
  ], [0.08, 0.6, 0.32]),
  h2('2.6 Permissions and Security'),
  p('[What the product asks for (permissions, accounts, network access) and why. Assessors read this section.]'),
  table(['Permission', 'Why it is needed'], [
    ['[Permission]', '[Reason, and how it is limited]'],
  ], [0.3, 0.7]),
];

const stories = [
  h1('3. User Stories & Acceptance Criteria'),
  p('Each user story maps to the functional requirements in the requirements document. Acceptance criteria are observable, testable behaviours.', { italics: true }),
  ...story('US-01', '[Title]', 'As a [user], I want to [goal], so that [benefit].', [
    '[Observable, testable behaviour with any numbers that make it checkable]',
    '[What happens on failure or an edge case]',
  ], 'Planned for V1.'),
];

const technical = [
  h1('4. Technical Implementation Notes'),
  h2('4.1 Components'),
  p('[Product] will consist of:'),
  bullet('**[Component]**: [what it does and what it must never do]'),
  h2('4.2 [Hardest technical area]'),
  p('[How it will work, and the main risk.]'),
  h2('4.3 Key Libraries'),
  table(['Library', 'Purpose', 'Notes'], [
    ['[Library]', '[Purpose]', '[Why this one; size or licence notes]'],
  ], [0.25, 0.25, 0.5]),
  h2('4.4 Security & Information Governance'),
  bullet('[Assessment, e.g. DPIA, DTAC, DSP Toolkit] - [who leads it]'),
  h2('4.5 Testing'),
  p('[Planned testing: functional, performance, accessibility, user testing; which browsers or devices; how tests trace to requirement IDs.]'),
];

const roadmap = [
  h1('5. Phased Roadmap'),
  table(['Phase', 'Theme', 'Scope', 'Status'], [
    ['V1', '[Theme]', '[Scope]', '[Planned: begins when requirements are approved]'],
    ['V2', '[Theme]', '[Candidates, driven by user feedback]', 'To be agreed'],
  ], [0.08, 0.17, 0.5, 0.25]),
];

const delivery = [
  h1('6. Delivery Plan & Commercial Model'),
  h2('6.1 Delivery Plan'),
  p('Estimated effort for V1, with the status of each item.'),
  table(['Feature / Work Item', 'Days', 'Status'], [
    ['1. Requirements & Design', '[n]', 'Done (requirements document, this specification, UI design reference)'],
    ['2. [Work item]', '[n]', 'To do'],
    ['TOTAL', '[n] days', ''],
  ], [0.5, 0.15, 0.35]),
  h2('6.2 Proposed Commercial Model'),
  p('[Only if the reader should see it: one-off licence, day rate, subscription, what support is included and for how long. Leave prices out until agreed.]'),
];

const questions = [
  h1('7. Open Questions & Remaining Decisions'),
  p('[Copy from the requirements document: same refs, owners and wording.] Items highlighted in yellow need attention before delivery.'),
  table(['Ref', 'Question', 'Owner', 'Impact if unresolved'], [
    ['OQ-01', '[Question]', '[Owner]', '[Impact]'],
  ], [0.09, 0.47, 0.19, 0.25], { highlight: (row) => ['OQ-01'].includes(row[0]) }),
];

// ---------- document ----------

const doc = makeDocument({
  title: `${PRODUCT} Product Specification Document`,
  headerText: `${PRODUCT}  |  Product Specification Document  |  v${VERSION}  |  ${DATE}`,
  author: AUTHOR,
  footerText: 'Confidential',
  children: [...coverPage, ...overview, ...architecture, ...stories, ...technical, ...roadmap, ...delivery, ...questions],
});

const out = resolve(import.meta.dirname, '../product-spec.docx');
await writeFile(out, await Packer.toBuffer(doc));
console.log(`Wrote ${out}`);
