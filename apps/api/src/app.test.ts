import request from 'supertest';
import { describe, expect, test } from 'vitest';

import { app } from './app.js';
import { buildSuppliersDocx } from './modules/suppliers/docx-export.js';

describe('API', () => {
  test('health check', async () => {
    await request(app).get('/api/health').expect(200, { status: 'ok' });
  });

  test('unknown API routes return JSON 404', async () => {
    await request(app).get('/api/nope').expect(404, { error: 'Not found' });
  });

  test('data routes answer 503 when no database is configured', async () => {
    await request(app).get('/api/regions').expect(503);
  });

  test('a bad region code is a 400, before the database is touched', async () => {
    const res = await request(app).get('/api/regions/abc/suppliers').expect(400);
    expect(res.body.issues).toContain('Region code must have 10 digits');
  });

  test('saving rejects a row with a broken INN', async () => {
    const res = await request(app)
      .put('/api/regions/0100000000/suppliers')
      .send({ rows: [{ name: 'Org', inn: '7707083894' }] })
      .expect(400);
    expect(res.body.issues[0]).toMatch(/INN/);
  });

  test('import needs a file', async () => {
    await request(app).post('/api/suppliers/import').set('Content-Type', 'application/octet-stream').expect(400);
  });

  test('import rejects a file that is not a .docx', async () => {
    await request(app).post('/api/suppliers/import').set('Content-Type', 'application/octet-stream').send(Buffer.from('not a zip')).expect(422);
  });

  test('the printed form reads back through the import', async () => {
    const row = {
      name: 'ГБУЗ «Станция переливания крови»',
      address: 'г. Барнаул, ул. Садовая, д. 5',
      inn: '7707083893',
      plasmaMax: '12.5',
      plasmaPrice: '10',
      rbcMax: null,
      rbcPrice: null,
      immunoglobulinMax: '0.25',
      immunoglobulinPrice: '180.123456',
      albuminMax: '3',
      albuminPrice: '30',
    };
    const docx = await buildSuppliersDocx('Алтайский край', [row]);
    const res = await request(app).post('/api/suppliers/import').set('Content-Type', 'application/octet-stream').send(docx).expect(200);
    expect(res.body).toEqual({ skipped: 0, rows: [{ ...row, rbcMax: '', rbcPrice: '' }] });
  });
});
