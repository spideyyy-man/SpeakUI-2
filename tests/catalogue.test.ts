import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { createCatalogueApp } from '../server/catalogue.js';
import { createDatabaseAdapter, runMigrations, type DatabaseAdapter } from '../server/db/client.js';
import { seedDatabaseIfEmpty } from '../server/seed/index.js';
import { createGuest } from '../src/lib/guest';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** Hides what two servers or two learners can never share: generated ids and the moment something happened. */
function comparable(value: unknown): unknown {
  const unique = /^(id|conceptId|firstAcknowledgedAt|lastAcknowledgedAt|occurredAt)$/;
  return JSON.parse(
    JSON.stringify(value, (key, v: unknown) => (unique.test(key) && typeof v === 'string' ? `<${key}>` : v))
  );
}

describe('The library and guest learning answer as the database version does', () => {
  let db: DatabaseAdapter;
  let withDatabase: ReturnType<typeof createApp>;
  const withoutDatabase = createCatalogueApp();

  beforeAll(async () => {
    process.env.DISABLE_RATE_LIMIT = 'true';
    process.env.SESSION_SECRET = 'vitest-session-secret-speak-ui-2026';
    db = createDatabaseAdapter({ pgliteDir: 'memory://' });
    await runMigrations(db);
    await seedDatabaseIfEmpty(db);
    withDatabase = createApp(db);
  });

  afterAll(async () => {
    await db.close();
  });

  it.each([
    '/api/domains',
    '/api/concepts?limit=100',
    '/api/concepts?domain=visual-effects&limit=5&offset=3',
    '/api/concepts/dropdown-menu',
    '/api/concepts/no-such-lesson',
    '/api/explore',
    '/api/explore?page=2&pageSize=60&sort=importance',
    '/api/explore?sort=alphabetical&pageSize=60',
    '/api/explore?sort=duration&difficulty=intermediate',
    '/api/explore?domain=motion-animation&status=unacknowledged',
    '/api/explore?status=learned',
    '/api/explore?page=9999',
    '/api/explore?domain=nonsense',
    '/api/explore?search=zzqqxx',
  ])('GET %s', async (path) => {
    const expected = await request(withDatabase).get(path);
    const actual = await request(withoutDatabase).get(path);
    expect(actual.status).toBe(expected.status);
    expect(comparable(actual.body)).toEqual(comparable(expected.body));
  });

  // Scores differ in detail from PostgreSQL's, so only the best answer has to agree.
  it.each([
    'Dropdown Menu',
    'modal dialog',
    'backdrop blur',
    'The menu that opens below a button',
    'snackbar',
    'kebab menu',
    'dropdwon',
    'color picker',
    'c++ (or 50%)',
  ])('finds the same best match for "%s"', async (search) => {
    const query = { search, pageSize: 60 };
    const expected = await request(withDatabase).get('/api/explore').query(query);
    const actual = await request(withoutDatabase).get('/api/explore').query(query);
    expect(actual.body.items[0]?.slug).toBe(expected.body.items[0]?.slug);
  });

  it('answers alike for both spellings', async () => {
    for (const app of [withDatabase, withoutDatabase]) {
      const found = async (search: string) => {
        const { body } = await request(app).get('/api/explore').query({ search, pageSize: 60 });
        return (body.items as Array<{ slug: string }>).map((i) => i.slug);
      };
      expect(await found('gray')).toEqual(await found('grey'));
      expect((await found('gray')).length).toBeGreaterThan(0);
    }
  });

  it('never lets a CDN share an answer that can hold progress', async () => {
    const member = request.agent(withDatabase);
    await member
      .post('/api/auth/register')
      .send({ email: 'caching@example.com', password: 'SecurePassword123!', displayName: 'Caching' })
      .expect(201);
    for (const path of ['/api/explore', '/api/concepts/dropdown-menu']) {
      expect((await member.get(path)).headers['cache-control'], path).toBe('no-store, private');
      const visitor = await request(withDatabase).get(path);
      expect(visitor.headers['cache-control'], path).not.toContain('s-maxage');
      expect(visitor.headers.vary, path).toMatch(/cookie/i);
    }
    expect((await request(withDatabase).get('/api/concepts')).headers['cache-control']).toContain('s-maxage');
  });

  it('gives every lesson its own id, the same on each server', async () => {
    const ids = async () =>
      ((await request(createCatalogueApp()).get('/api/concepts?limit=100')).body.items as Array<{ id: string }>).map((c) => c.id);
    const first = await ids();
    expect(first.every((id) => UUID.test(id))).toBe(true);
    expect(new Set(first).size).toBe(first.length);
    expect(await ids()).toEqual(first);
  });

  it('gives a guest the answers a member gets for the same learning', async () => {
    const member = request.agent(withDatabase);
    await member
      .post('/api/auth/register')
      .send({ email: 'parity@example.com', password: 'SecurePassword123!', displayName: 'Parity' })
      .expect(201);

    const kept = new Map<string, string>();
    let tick = Date.now();
    const guest = createGuest({
      storage: () => ({
        getItem: (key) => kept.get(key) ?? null,
        setItem: (key, value) => void kept.set(key, value),
        removeItem: (key) => void kept.delete(key),
      }),
      fetchJson: async <T>(path: string) => (await request(withDatabase).get(path).expect(200)).body as T,
      now: () => new Date((tick += 5)),
    });

    const learn = async (slug: string, action: string) => {
      const { concept } = (await request(withDatabase).get(`/api/concepts/${slug}`)).body;
      const answer = { conceptId: concept.id, action, timezone: 'UTC' };
      const expected = (await member.post('/api/discovery/acknowledge').send(answer).expect(200)).body;
      const actual = (await guest.request('/api/discovery/acknowledge', {
        method: 'POST',
        body: JSON.stringify(answer),
      })) as typeof expected;
      expect(actual.nextDiscovery.progressSummary).toEqual(expected.nextDiscovery.progressSummary);
      expect(Object.keys(actual).sort()).toEqual(Object.keys(expected).sort());
      expect(Object.keys(actual.nextDiscovery).sort()).toEqual(Object.keys(expected.nextDiscovery).sort());
    };
    await learn('dropdown-menu', 'learned');
    await learn('interactive-button', 'already_known');

    const correction = { status: 'learned', timezone: 'UTC' };
    await member.patch('/api/inventory/interactive-button/status').send(correction).expect(200);
    await guest.request('/api/inventory/interactive-button/status', { method: 'PATCH', body: JSON.stringify(correction) });

    for (const path of [
      '/api/inventory',
      '/api/inventory?sort=alphabetical&search=menu',
      '/api/inventory/dropdown-menu',
      '/api/calendar?timezone=UTC',
      '/api/statistics?timezone=UTC',
      '/api/concepts/dropdown-menu',
      '/api/explore?sort=alphabetical',
      '/api/explore?status=learned',
      '/api/explore?status=unacknowledged&page=2&pageSize=10',
    ]) {
      const expected = (await member.get(path).expect(200)).body;
      expect(comparable(await guest.request(path)), path).toEqual(comparable(expected));
    }
  });
});
