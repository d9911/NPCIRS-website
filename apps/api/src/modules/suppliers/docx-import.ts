import mammoth from 'mammoth';

import { NUMBER_FIELDS } from './supplier.js';

import type { NumberField } from './supplier.js';

export type ImportedRow = { name: string; address: string; inn: string } & Record<NumberField, string>;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e] ?? '');
const stripTags = (s: string) => decode(s.replace(/<[^>]+>/g, '')).trim();

function cellParagraphs(cellHtml: string) {
  const paragraphs = [...cellHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => stripTags(m[1] ?? '')).filter(Boolean);
  return paragraphs.length ? paragraphs : [stripTags(cellHtml)].filter(Boolean);
}

const NUMBER = /^\d{1,11}([.,]\d{1,6})?$/;
const normalizeNumber = (s: string) => s.replace(/\s/g, '');

/** "Name / address / ИНН 1234567890" in one cell, as the printed form has it. */
function splitOrgCell(paragraphs: string[]) {
  const innAt = paragraphs.findIndex((p) => /ИНН/i.test(p));
  const inn = innAt >= 0 ? (paragraphs[innAt]!.match(/\d{10}/)?.[0] ?? '') : '';
  const rest = paragraphs.filter((_, i) => i !== innAt);
  return { name: rest[0] ?? '', address: rest.slice(1).join(', '), inn };
}

/**
 * Reads supplier rows from the first table that has them. Two layouts work: the printed form (org cell + 8 numbers)
 * and a flat one (name, address, INN + 8 numbers). Header and numbering rows are skipped.
 */
export async function parseSuppliersDocx(buffer: Buffer) {
  const { value: html } = await mammoth.convertToHtml({ buffer });
  const rows: ImportedRow[] = [];
  let skipped = 0;

  for (const tr of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...(tr[1] ?? '').matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => m[1] ?? '');
    if (cells.length !== 9 && cells.length !== 11) continue;

    const numbers = cells.slice(-8).map((c) => normalizeNumber(stripTags(c)));
    if (!numbers.every((n) => n === '' || NUMBER.test(n))) continue; // header row
    const org =
      cells.length === 9 ? splitOrgCell(cellParagraphs(cells[0]!)) : { name: stripTags(cells[0]!), address: stripTags(cells[1]!), inn: stripTags(cells[2]!) };
    if (/^\d+$/.test(org.name)) continue; // column numbering row
    if (!org.name) {
      skipped++;
      continue;
    }
    rows.push({ ...org, ...(Object.fromEntries(NUMBER_FIELDS.map((f, i) => [f, numbers[i]!.replace(',', '.')])) as Record<NumberField, string>) });
  }
  return { rows, skipped };
}
