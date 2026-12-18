import { isValidDecimal, isValidInn } from '@/shared/lib';

import { FIELDS, NUMBER_FIELDS } from './types';

import type { MessageKey } from '@/shared/i18n';

import type { DraftRow, Field, Supplier } from './types';

let seq = 0;
const nextKey = () => `new-${++seq}`;

export const emptyDraft = (): DraftRow => ({ key: nextKey(), ...(Object.fromEntries(FIELDS.map((f) => [f, ''])) as Record<Field, string>) });

export const toDraft = (s: Supplier): DraftRow => ({
  key: `id-${s.id}`,
  id: s.id,
  ...(Object.fromEntries(FIELDS.map((f) => [f, s[f] ?? ''])) as Record<Field, string>),
});

/** Rows parsed from a Word file arrive without ids: they become new rows. */
export const fromImported = (row: Partial<Record<Field, string>>): DraftRow => ({ ...emptyDraft(), ...row });

export const toPayload = ({ key: _key, ...row }: DraftRow) => row;

/** Field -> message for every invalid cell of a row. Empty optional cells are fine. */
export function validateRow(row: DraftRow) {
  const errors: Partial<Record<Field, MessageKey>> = {};
  if (!row.name.trim()) errors.name = 'error.name';
  if (row.inn.trim() && !isValidInn(row.inn.trim())) errors.inn = 'error.inn';
  for (const f of NUMBER_FIELDS) if (row[f].trim() && !isValidDecimal(row[f])) errors[f] = 'error.number';
  return errors;
}

export const sameRows = (a: DraftRow[], b: DraftRow[]) => JSON.stringify(a.map(toPayload)) === JSON.stringify(b.map(toPayload));

export const matchesQuery = (row: DraftRow, query: string) => {
  const q = query.trim().toLowerCase();
  return !q || [row.name, row.address, row.inn].some((v) => v.toLowerCase().includes(q));
};
