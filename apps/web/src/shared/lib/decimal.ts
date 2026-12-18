/** NUMERIC(17,6): up to 11 integer digits and 6 decimals, never negative. Comma or point, spaces allowed. */
export const isValidDecimal = (value: string) => /^\d{1,11}([.,]\d{1,6})?$/.test(value.replace(/\s/g, ''));

export const formatNumber = (value: string | number | null | undefined, locale: string, maximumFractionDigits = 2) =>
  value === null || value === undefined || value === '' ? '—' : new Intl.NumberFormat(locale, { maximumFractionDigits }).format(Number(value));
