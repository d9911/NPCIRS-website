export const PRODUCTS = ['plasma', 'rbc', 'immunoglobulin', 'albumin'] as const;
export type Product = (typeof PRODUCTS)[number];

export const NUMBER_FIELDS = PRODUCTS.flatMap((p) => [`${p}Max`, `${p}Price`] as const);
export type NumberField = (typeof NUMBER_FIELDS)[number];

export const TEXT_FIELDS = ['name', 'address', 'inn'] as const;
export type TextField = (typeof TEXT_FIELDS)[number];

export type Field = TextField | NumberField;
export const FIELDS: readonly Field[] = [...TEXT_FIELDS, ...NUMBER_FIELDS];

/** As the API sends it: NUMERIC values travel as strings so no precision is lost. */
export type Supplier = { id: number; name: string; address: string | null; inn: string | null } & Record<NumberField, string | null>;

/** A grid row while it is being edited: every cell is a string, `key` is stable for React. */
export type DraftRow = { key: string; id?: number } & Record<Field, string>;

export type SupplyStats = {
  subjects: number;
  federal: number;
  organizations: number;
  regionsWithData: number;
  products: { product: Product; volume: string; price: string | null }[];
  topRegions: { code: string; name: string; organizations: number; volume: string | null }[];
};
