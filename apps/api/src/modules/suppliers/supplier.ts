import { z } from 'zod';

import { isValidInn } from '../../lib/inn.js';

export const PRODUCTS = ['plasma', 'rbc', 'immunoglobulin', 'albumin'] as const;
export type Product = (typeof PRODUCTS)[number];

/** Product names exactly as the printed form spells them. */
export const PRODUCT_TITLES: Record<Product, string> = {
  plasma: 'Плазма свежезамороженная',
  rbc: 'Эритроцитарная масса',
  immunoglobulin: 'Иммуноглобулин человека',
  albumin: 'Альбумин 10-процентный',
};

export const NUMBER_FIELDS = PRODUCTS.flatMap((p) => [`${p}Max`, `${p}Price`] as const);
export type NumberField = (typeof NUMBER_FIELDS)[number];

/** API field -> mpe1gem column. */
export const COLUMNS: Record<'name' | 'address' | 'inn' | NumberField, string> = {
  name: 'naim_org',
  address: 'adr_fact',
  inn: 'inn',
  plasmaMax: 'plazma_max',
  plasmaPrice: 'plazma_cena',
  rbcMax: 'erm_max',
  rbcPrice: 'erm_cena',
  immunoglobulinMax: 'immg_max',
  immunoglobulinPrice: 'immg_cena',
  albuminMax: 'alb_max',
  albuminPrice: 'alb_cena',
};

export const SELECT_COLUMNS = ['id', ...Object.entries(COLUMNS).map(([field, column]) => `${column} AS "${field}"`)].join(', ');

const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

/** NUMERIC(17,6): up to 11 integer digits and 6 decimals, never negative. A comma works as the decimal separator. */
const Decimal = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .transform((s) => s.replace(/\s/g, '').replace(',', '.'))
    .pipe(z.string().regex(/^\d{1,11}(\.\d{1,6})?$/, 'Must be a non-negative number with up to 11 digits before the point and 6 after'))
    .nullable(),
);

const OptionalDecimal = Decimal.default(null);

const Inn = z.preprocess(emptyToNull, z.string().trim().refine(isValidInn, 'INN must have 10 digits and a valid control digit').nullable());

export const SupplierInput = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1, 'Name is required').max(1000),
  address: z.preprocess(emptyToNull, z.string().trim().max(1000).nullable()).default(null),
  inn: Inn.default(null),
  ...(Object.fromEntries(NUMBER_FIELDS.map((f) => [f, OptionalDecimal])) as Record<NumberField, typeof OptionalDecimal>),
});

export type SupplierInput = z.infer<typeof SupplierInput>;
export type Supplier = SupplierInput & { id: number };

/** pg returns NUMERIC as '12.500000': drop the padding. */
export const trimDecimal = (v: string | null) => (v === null ? null : v.includes('.') ? v.replace(/\.?0+$/, '') : v);

export function fromRow(row: Record<string, unknown>): Supplier {
  const out = { ...row } as Record<string, unknown>;
  for (const f of NUMBER_FIELDS) out[f] = trimDecimal(row[f] as string | null);
  return out as Supplier;
}
