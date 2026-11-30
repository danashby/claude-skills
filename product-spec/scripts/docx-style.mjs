// Shared styling for generated Word documents: Arial, navy/blue headings, navy table headers,
// A4 with 2 cm margins. Import the helpers into a generator script (see spec-template.mjs).
import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, LevelFormat, PageBreak, Paragraph,
  ShadingType, Table, TableCell, TableRow, TabStopType, TextRun, VerticalAlign, WidthType,
} from 'docx';

export const NAVY = '1F4E79';
export const BLUE = '2E75B6';
export const PALE = 'D5E8F0';
export const STRIPE = 'F2F2F2';
export const YELLOW = 'FFFF00';
export const GREEN = 'E2EFDA';
export const GREY = '444444';
export const WIDTH = 9638; // A4 minus 2 cm margins

// ---------- building blocks ----------

/** Text with **bold** and `code` spans. */
export function runs(text, base = {}) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).filter(Boolean).map((part) => {
    if (part.startsWith('**')) return new TextRun({ text: part.slice(2, -2), bold: true, font: 'Arial', ...base });
    if (part.startsWith('`')) return new TextRun({ text: part.slice(1, -1), font: 'Consolas', ...base });
    return new TextRun({ text: part, font: 'Arial', ...base });
  });
}
export const p = (text, opts = {}) =>
  new Paragraph({ spacing: { before: 100, after: 100 }, children: runs(text, { size: 22, color: '000000', ...opts }) });
export const h1 = (text) =>
  new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 160 }, children: [new TextRun({ text, bold: true, color: NAVY, size: 32, font: 'Arial' })] });
export const h2 = (text) =>
  new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 140 }, children: [new TextRun({ text, bold: true, color: BLUE, size: 26, font: 'Arial' })] });
export const bullet = (text, size = 22, color = '000000') =>
  new Paragraph({ numbering: { reference: 'bullets', level: 0 }, spacing: { before: 40, after: 40 }, children: runs(text, { size, color }) });
export const spacer = () => new Paragraph({ spacing: { before: 80, after: 80 }, children: [] });

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

export function cell(content, width, { fill = 'FFFFFF', color = '000000', bold = false, size = 20 } = {}) {
  const paragraphs = (Array.isArray(content) ? content : [content]).map((c) =>
    c instanceof Paragraph ? c : new Paragraph({ spacing: { before: 60, after: 60 }, children: runs(String(c), { size, color, bold }) }),
  );
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: VerticalAlign.TOP,
    children: paragraphs,
  });
}

/**
 * Navy header row, striped body. `highlight(row)` returns true to shade a row yellow;
 * `rowFill(row)` can return any other fill colour for a row.
 */
export function table(headers, rows, fractions, { highlight = () => false, rowFill = () => null } = {}) {
  const widths = fractions.map((f) => Math.round(WIDTH * f));
  widths[widths.length - 1] += WIDTH - widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], { fill: NAVY, color: 'FFFFFF', bold: true })) }),
      ...rows.map((row, r) =>
        new TableRow({
          children: row.map((value, i) =>
            cell(value, widths[i], { fill: highlight(row) ? YELLOW : rowFill(row) ?? (r % 2 ? 'FFFFFF' : STRIPE), bold: i === 0 && /^[A-Z]+-?[A-Z0-9-]*\d/.test(String(value)) }),
          ),
        }),
      ),
    ],
  });
}

/** Label column on the left (navy, blue, pale), content on the right: the value proposition style. */
export function labelTable(rows) {
  const widths = [1700, WIDTH - 1700];
  const fills = [NAVY, BLUE, PALE];
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map(([label, ...paras], i) =>
      new TableRow({
        children: [
          cell(label, widths[0], { fill: fills[i % 3], color: i % 3 === 2 ? '000000' : 'FFFFFF', bold: true, size: 22 }),
          cell(paras.map((t) => new Paragraph({ spacing: { before: 100, after: 100 }, children: runs(t, { size: 22 }) })), widths[1]),
        ],
      }),
    ),
  });
}

/** A user story: the story on navy, acceptance criteria below, status at the foot. */
export function story(id, title, text, criteria, status) {
  const widths = [1700, WIDTH - 1700];
  return [
    h2(`${id}: ${title}`),
    new Table({
      width: { size: WIDTH, type: WidthType.DXA },
      columnWidths: widths,
      rows: [
        new TableRow({ children: [cell('User Story', widths[0], { fill: NAVY, color: 'FFFFFF', bold: true }), cell(text, widths[1], { fill: NAVY, color: 'FFFFFF' })] }),
        new TableRow({ children: [cell('Acceptance Criteria', widths[0], { fill: PALE, bold: true }), cell(criteria.map((c) => bullet(c, 20)), widths[1])] }),
        new TableRow({ children: [cell('Status', widths[0], { fill: STRIPE, bold: true }), cell(status, widths[1], { fill: STRIPE })] }),
      ],
    }),
  ];
}


// ---------- contracts ----------

/** A numbered clause: "2.1" hanging to the left of the text. */
export const clause = (num, text) =>
  new Paragraph({ spacing: { before: 80, after: 80 }, indent: { left: 720, hanging: 720 }, tabStops: [{ type: TabStopType.LEFT, position: 720 }], children: [new TextRun({ text: `${num}\t`, bold: true, font: 'Arial', size: 22 }), ...runs(text, { size: 22 })] });

/** A lettered sub-clause, e.g. "(a)", indented under its clause. */
export const sub = (letter, text) =>
  new Paragraph({ spacing: { before: 40, after: 40 }, indent: { left: 1296, hanging: 576 }, tabStops: [{ type: TabStopType.LEFT, position: 1296 }], children: [new TextRun({ text: `(${letter})\t`, font: 'Arial', size: 22 }), ...runs(text, { size: 22 })] });

/** A shaded one-cell box for draft warnings. */
export function notice(title, text) {
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA },
    columnWidths: [WIDTH],
    rows: [new TableRow({ children: [cell([new Paragraph({ spacing: { before: 40, after: 40 }, children: runs(`**${title}** ${text}`, { size: 20 }) })], WIDTH, { fill: 'FFF2CC' })] })],
  });
}

/** A note for the reviewing solicitor, highlighted so it is easy to find and remove. */
export const reviewNote = (text) =>
  new Paragraph({ spacing: { before: 60, after: 100 }, indent: { left: 720 }, children: runs(`Note for reviewer: ${text}`, { size: 20, italics: true, highlight: 'yellow' }) });

/** Signature blocks, one column per party. */
export function signatures(parties) {
  const w = Math.floor(WIDTH / parties.length);
  const lines = ['Signature', 'Name', 'Position', 'Date'];
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA },
    columnWidths: parties.map(() => w),
    rows: [
      new TableRow({ children: parties.map((name) => cell(`**Signed for and on behalf of ${name}**`, w)) }),
      ...lines.map((label) => new TableRow({ children: parties.map(() => cell([new Paragraph({ spacing: { before: 360, after: 40 }, children: [new TextRun({ text: `${label}: ____________________________`, font: 'Arial', size: 20 })] })], w)) })),
    ],
  });
}

/** Title page: big product name, document title, subtitle and a key/value block, then a page break. */
export function cover(title, subtitle, details, product = '') {
  return [
    new Paragraph({ spacing: { before: 2400, after: 0 }, children: [new TextRun({ text: product, bold: true, color: NAVY, size: 80, font: 'Arial' })] }),
    new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: title, color: BLUE, size: 36, font: 'Arial' })] }),
    new Paragraph({ spacing: { after: 600 }, children: [new TextRun({ text: subtitle, color: GREY, size: 26, font: 'Arial' })] }),
    ...details.map(([k, v]) => new Paragraph({ spacing: { before: 40, after: 40 }, children: [new TextRun({ text: `${k}:  `, bold: true, size: 22, font: 'Arial' }), new TextRun({ text: v, size: 22, font: 'Arial' })] })),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

/** The document shell: styles, bullets, header line and confidentiality footer. */
export function makeDocument({ title, headerText, children, author = '', footerText = 'Confidential' }) {
  return new Document({
    creator: author,
    title,
    styles: {
      default: { document: { run: { font: 'Arial', size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 32, bold: true, color: NAVY }, paragraph: { spacing: { before: 360, after: 160 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 26, bold: true, color: BLUE }, paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 1 } },
      ],
    },
    numbering: {
      config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] }],
    },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134, header: 708, footer: 708 } } },
        headers: {
          default: new Header({
            children: [new Paragraph({
              border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLUE, space: 4 } },
              children: [new TextRun({ text: headerText, size: 16, color: '666666', font: 'Arial' })],
            })],
          }),
        },
        footers: {
          default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: footerText, size: 16, color: '666666', font: 'Arial' })] })] }),
        },
        children,
      },
    ],
  });
}
