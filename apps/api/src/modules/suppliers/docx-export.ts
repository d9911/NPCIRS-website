import { AlignmentType, BorderStyle, Document, Packer, PageOrientation, Paragraph, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType } from 'docx';

import { NUMBER_FIELDS, PRODUCT_TITLES, PRODUCTS } from './supplier.js';

import type { SupplierInput } from './supplier.js';

const FONT = 'Times New Roman';
const SIZE = 20; // half-points: 10 pt

const text = (value: string, opts: { bold?: boolean; size?: number } = {}) =>
  new TextRun({ text: value, font: FONT, size: opts.size ?? SIZE, bold: opts.bold });

const para = (value: string, opts: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {}) =>
  new Paragraph({ alignment: opts.align ?? AlignmentType.CENTER, children: [text(value, opts)] });

const cell = (children: Paragraph[], span: { rowSpan?: number; columnSpan?: number } = {}) =>
  new TableCell({ children, verticalAlign: VerticalAlign.CENTER, margins: { top: 40, bottom: 40, left: 60, right: 60 }, ...span });

/** Org name, address and INN share the first column, one paragraph each: the import reads them back the same way. */
export const orgParagraphs = (row: SupplierInput) =>
  [row.name, row.address, row.inn ? `ИНН ${row.inn}` : null].filter((v): v is string => Boolean(v)).map((v) => para(v, { align: AlignmentType.LEFT }));

const formatNumber = (v: string | null) => (v === null ? '' : v.replace('.', ','));

/** The printed form "СВЕДЕНИЯ о возможностях организаций…" from the requirements. */
export async function buildSuppliersDocx(regionName: string, rows: SupplierInput[]) {
  const header = [
    new TableRow({
      tableHeader: true,
      children: [
        cell([para('Организации-исполнители, местонахождение, ИНН', { bold: true })], { rowSpan: 2 }),
        ...PRODUCTS.map((p) => cell([para(PRODUCT_TITLES[p], { bold: true })], { columnSpan: 2 })),
      ],
    }),
    new TableRow({
      tableHeader: true,
      children: PRODUCTS.flatMap(() => [cell([para('Макс. об. (тыс. литров)')]), cell([para('Цена (тыс. руб. за один литр)')])]),
    }),
  ];
  const body = rows.map(
    (row) => new TableRow({ cantSplit: true, children: [cell(orgParagraphs(row)), ...NUMBER_FIELDS.map((f) => cell([para(formatNumber(row[f]))]))] }),
  );

  const doc = new Document({
    creator: 'NPCIRS',
    title: `Сведения о возможностях организаций: ${regionName}`,
    sections: [
      {
        properties: { page: { size: { orientation: PageOrientation.LANDSCAPE }, margin: { top: 850, bottom: 850, left: 850, right: 850 } } },
        children: [
          para('СВЕДЕНИЯ', { bold: true, size: 28 }),
          para('о возможностях организаций, находящихся в ведении или сфере деятельности', { size: 24 }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } },
            children: [text(regionName, { bold: true, size: 24 })],
          }),
          para('(наименование федерального органа исполнительной власти, субъекта Российской Федерации)', { size: 16 }),
          para(''),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [4200, ...NUMBER_FIELDS.map(() => 1300)], rows: [...header, ...body] }),
          para(''),
          para('Руководитель (заместитель руководителя)  ____________________', { align: AlignmentType.LEFT, size: 24 }),
          para('«___» ______________ 20__ г.', { align: AlignmentType.LEFT, size: 24 }),
        ],
      },
    ],
  });
  return Packer.toBuffer(doc);
}
