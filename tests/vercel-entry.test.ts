import { describe, expect, it } from 'vitest';
import request from 'supertest';
import handler from '../api/index.js';

describe('Vercel entry (api/index.ts)', () => {
  it('answers 503 without DATABASE_URL and tries again on the next request', async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await request(handler).get('/api/health');
        expect(res.status).toBe(503);
        expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
      }
    } finally {
      if (saved !== undefined) process.env.DATABASE_URL = saved;
    }
  });
});
