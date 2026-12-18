import { readdir, readFile } from 'node:fs/promises';

import pg from 'pg';

import { env } from '../config.js';
import { HttpError } from '../lib/errors.js';

import type { PoolClient } from 'pg';

const SQL_DIR = new URL('./sql/', import.meta.url);

const pool = env.DATABASE_URL ? new pg.Pool({ connectionString: env.DATABASE_URL }) : null;

export function db() {
  if (!pool) throw new HttpError(503, 'Database is not configured (DATABASE_URL)');
  return pool;
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await db().connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/** Applies numbered sql/*.sql files once each, in order, then the demo rows if asked and the table is empty. */
export async function migrate() {
  if (!pool) {
    console.warn('DATABASE_URL is not set: the API runs without a database');
    return;
  }
  await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
  const { rows } = await pool.query<{ name: string }>('SELECT name FROM schema_migrations');
  const applied = new Set(rows.map((r) => r.name));
  const files = (await readdir(SQL_DIR)).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();

  for (const file of files.filter((f) => !applied.has(f))) {
    const sql = await readFile(new URL(file, SQL_DIR), 'utf8');
    await transaction(async (c) => {
      await c.query(sql);
      await c.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    });
    console.log(`migration ${file} applied`);
  }

  if (env.SEED_DEMO) {
    const { rows: count } = await pool.query<{ n: number }>('SELECT count(*)::int AS n FROM minzdrav.mpe1gem');
    if (count[0]?.n === 0) await pool.query(await readFile(new URL('demo.sql', SQL_DIR), 'utf8'));
  }
}

export const closeDb = async () => {
  await pool?.end();
};
