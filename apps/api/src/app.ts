import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config.js';
import { errorHandler } from './lib/errors.js';
import { requestLog } from './lib/request-log.js';
import { regionsRouter } from './modules/regions/regions.router.js';
import { statsRouter } from './modules/stats/stats.router.js';
import { importRouter, regionSuppliersRouter } from './modules/suppliers/suppliers.router.js';

export const app = express()
  .disable('x-powered-by')
  .use(helmet())
  .use(cors({ origin: env.CORS_ORIGIN.split(','), exposedHeaders: ['Content-Disposition'] }))
  .use(express.json({ limit: '1mb' }))
  .use(requestLog)
  .get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  })
  .use('/api/regions/:code/suppliers', regionSuppliersRouter)
  .use('/api/regions', regionsRouter)
  .use('/api/suppliers/import', importRouter)
  .use('/api/stats', statsRouter)
  .use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  })
  .use(errorHandler);
