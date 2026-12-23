import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import handler from '../api/index.js';

describe('Vercel entry (api/index.ts)', () => {
  const saved = process.env.DATABASE_URL;
  beforeAll(() => {
    delete process.env.DATABASE_URL;
  });
  afterAll(() => {
    if (saved === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = saved;
  });

  // First, because the app is kept once it has started.
  it('answers 503 while its database is unreachable, trying again each time and never serving the library instead', async () => {
    process.env.DATABASE_URL = 'postgres://nobody@127.0.0.1:1/none';
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await request(handler).get('/api/health');
      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
    }
    delete process.env.DATABASE_URL;
  });

  it('opens the lessons without DATABASE_URL, and says accounts are unavailable', async () => {
    const health = await request(handler).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({ status: 'ok', accounts: false });

    const me = await request(handler).get('/api/auth/me');
    expect(me.body).toEqual({ user: null, accounts: false });

    const lesson = await request(handler).get('/api/concepts/dropdown-menu');
    expect(lesson.status).toBe(200);
    expect(lesson.body.concept.title).toBe('Dropdown Menu');

    for (const res of [
      await request(handler).post('/api/auth/register').send({ email: 'a@example.com', password: 'x', displayName: 'A' }),
      await request(handler).get('/api/inventory'),
      await request(handler).get('/api/nothing-here'),
    ]) {
      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('ACCOUNTS_UNAVAILABLE');
    }
  });
});
