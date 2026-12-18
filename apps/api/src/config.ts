import { z } from 'zod';

const Env = z.object({
  PORT: z.coerce.number().int().default(3010),
  DATABASE_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().default('http://localhost:5180'),
  SEED_DEMO: z.stringbool().default(false),
});

export const env = Env.parse(process.env);

/** Biggest .docx the import endpoint accepts. */
export const IMPORT_LIMIT = '5mb';
