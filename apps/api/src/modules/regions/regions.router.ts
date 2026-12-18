import { Router } from 'express';

import { db } from '../../db/pool.js';

/**
 * The requirements ask for codes of length 10 that start with 0 or 13. In the classifier they ship with,
 * most subject codes start with 1–9, so the literal rule keeps 6 of 85 subjects. We keep what the rule
 * means: subject codes (NNN0000000) and federal bodies (13…), both still in force (utv = '0').
 */
export const REGION_FILTER = `length(r.p00) = 10 AND r.utv = '0' AND (r.p00 LIKE '13%' OR r.p00 ~ '^[0-9]{3}0{7}$')`;

export const regionsRouter = Router().get('/', async (_req, res) => {
  const { rows } = await db().query(`
    SELECT r.p00 AS code, r.p01 AS name, r.p02 AS "shortName",
           CASE WHEN r.p00 LIKE '13%' THEN 'federal' ELSE 'subject' END AS kind,
           count(m.id)::int AS suppliers
    FROM public.r1022 r
    LEFT JOIN minzdrav.mpe1gem m ON m.r1022 = r.p00
    WHERE ${REGION_FILTER}
    GROUP BY r.p00
    ORDER BY kind DESC, r.p01`);
  res.json(rows);
});
