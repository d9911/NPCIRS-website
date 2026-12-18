import { Router } from 'express';

import { db } from '../../db/pool.js';

import { REGION_FILTER } from '../regions/regions.router.js';
import { COLUMNS, PRODUCTS, trimDecimal } from '../suppliers/supplier.js';

const productTotals = PRODUCTS.map(
  (p) => `coalesce(sum(${COLUMNS[`${p}Max`]}), 0)::text AS "${p}Volume", round(avg(${COLUMNS[`${p}Price`]}), 2)::text AS "${p}Price"`,
).join(',\n');

const totalVolume = PRODUCTS.map((p) => `coalesce(${COLUMNS[`${p}Max`]}, 0)`).join(' + ');

export const statsRouter = Router().get('/', async (_req, res) => {
  const [regions, totals, top] = await Promise.all([
    db().query<{ subjects: number; federal: number }>(
      `SELECT count(*) FILTER (WHERE r.p00 NOT LIKE '13%')::int AS subjects, count(*) FILTER (WHERE r.p00 LIKE '13%')::int AS federal
       FROM public.r1022 r WHERE ${REGION_FILTER}`,
    ),
    db().query<Record<string, string | number | null>>(
      `SELECT count(*)::int AS organizations, count(DISTINCT r1022)::int AS "regionsWithData", ${productTotals} FROM minzdrav.mpe1gem`,
    ),
    db().query(
      `SELECT r.p00 AS code, r.p01 AS name, count(*)::int AS organizations, sum(${totalVolume})::text AS volume
       FROM minzdrav.mpe1gem m JOIN public.r1022 r ON r.p00 = m.r1022
       GROUP BY r.p00 ORDER BY sum(${totalVolume}) DESC NULLS LAST LIMIT 5`,
    ),
  ]);
  const t = totals.rows[0] ?? {};
  res.json({
    ...regions.rows[0],
    organizations: t.organizations,
    regionsWithData: t.regionsWithData,
    products: PRODUCTS.map((p) => ({ product: p, volume: trimDecimal(t[`${p}Volume`] as string), price: trimDecimal(t[`${p}Price`] as string | null) })),
    topRegions: top.rows.map((r) => ({ ...r, volume: trimDecimal(r.volume) })),
  });
});
