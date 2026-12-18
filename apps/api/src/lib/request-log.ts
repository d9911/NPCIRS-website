import type { RequestHandler } from 'express';

export const requestLog: RequestHandler = (req, res, next) => {
  if (process.env.NODE_ENV === 'test' || req.path === '/api/health') return next();
  const start = performance.now();
  res.on('finish', () => {
    const ms = Math.round(performance.now() - start);
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
};
