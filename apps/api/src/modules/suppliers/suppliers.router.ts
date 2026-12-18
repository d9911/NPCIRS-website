import express, { Router } from 'express';
import { z } from 'zod';

import { IMPORT_LIMIT } from '../../config.js';
import { db, transaction } from '../../db/pool.js';
import { HttpError } from '../../lib/errors.js';

import { buildSuppliersDocx } from './docx-export.js';
import { parseSuppliersDocx } from './docx-import.js';
import { COLUMNS, fromRow, SELECT_COLUMNS, SupplierInput } from './supplier.js';

import type { Pool, PoolClient } from 'pg';

type Queryable = Pool | PoolClient;

const Code = z.object({ code: z.string().regex(/^\d{10}$/, 'Region code must have 10 digits') });
const SaveBody = z.object({ rows: z.array(SupplierInput).max(1000) });

const FIELDS = Object.keys(COLUMNS) as (keyof typeof COLUMNS)[];
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

async function findRegion(q: Queryable, code: string) {
  const { rows } = await q.query<{ name: string }>('SELECT p01 AS name FROM public.r1022 WHERE p00 = $1', [code]);
  if (!rows[0]) throw new HttpError(404, 'Region not found');
  return rows[0];
}

const listSuppliers = async (q: Queryable, code: string) =>
  (await q.query(`SELECT ${SELECT_COLUMNS} FROM minzdrav.mpe1gem WHERE r1022 = $1 ORDER BY npp, id`, [code])).rows.map(fromRow);

const placeholder = (n: number) => `$${n}`;

export const regionSuppliersRouter = Router({ mergeParams: true })
  .get('/', async (req, res) => {
    const { code } = Code.parse(req.params);
    await findRegion(db(), code);
    res.json(await listSuppliers(db(), code));
  })
  // "Save" in the grid: the table as the user sees it becomes the stored one, in one transaction.
  .put('/', async (req, res) => {
    const { code } = Code.parse(req.params);
    const { rows } = SaveBody.parse(req.body);
    const saved = await transaction(async (c) => {
      await findRegion(c, code);
      const keep = rows.flatMap((r) => (r.id ? [r.id] : []));
      await c.query('DELETE FROM minzdrav.mpe1gem WHERE r1022 = $1 AND NOT (id = ANY($2::int[]))', [code, keep]);
      for (const [i, row] of rows.entries()) {
        const values = FIELDS.map((f) => row[f]);
        if (row.id) {
          const sets = FIELDS.map((f, j) => `${COLUMNS[f]} = ${placeholder(j + 4)}`).join(', ');
          const { rowCount } = await c.query(`UPDATE minzdrav.mpe1gem SET npp = $3, ${sets} WHERE id = $1 AND r1022 = $2`, [row.id, code, i + 1, ...values]);
          if (!rowCount) throw new HttpError(409, `Row ${row.id} no longer exists: reload the table`);
        } else {
          const columns = FIELDS.map((f) => COLUMNS[f]).join(', ');
          const params = FIELDS.map((_, j) => placeholder(j + 3)).join(', ');
          await c.query(`INSERT INTO minzdrav.mpe1gem (r1022, npp, ${columns}) VALUES ($1, $2, ${params})`, [code, i + 1, ...values]);
        }
      }
      return listSuppliers(c, code);
    });
    res.json(saved);
  })
  .get('/export.docx', async (req, res) => {
    const { code } = Code.parse(req.params);
    const region = await findRegion(db(), code);
    const buffer = await buildSuppliersDocx(region.name, await listSuppliers(db(), code));
    res.type(DOCX_TYPE).attachment(`svedeniya-${code}.docx`).send(buffer);
  });

/** Parses a .docx and returns the rows; nothing is stored until the user saves the grid. */
export const importRouter = Router().post('/', express.raw({ type: [DOCX_TYPE, 'application/octet-stream'], limit: IMPORT_LIMIT }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new HttpError(400, 'Send the .docx file as the request body');
  const parsed = await parseSuppliersDocx(req.body).catch(() => {
    throw new HttpError(422, 'The file is not a readable .docx document');
  });
  res.json(parsed);
});
