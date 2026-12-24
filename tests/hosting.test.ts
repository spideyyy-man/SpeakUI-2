import { readFileSync } from 'node:fs';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { SITEMAP_FILE, sitemap } from '../scripts/lesson-files';
import { createCatalogueApp } from '../server/catalogue';
import { ALL_SEED_CONCEPTS } from '../server/seed/index';

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  rewrites: Array<{ source: string; destination: string }>;
  headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
};
const matches = (source: string, path: string) => new RegExp(`^${source}$`).test(path);
const servedBy = (path: string) => vercel.rewrites.find((r) => matches(r.source, path))?.destination;

describe('How the site is served', () => {
  it('answers pages with the app, the API with the function, and a missing asset with neither', () => {
    expect(servedBy('/')).toBe('/index.html');
    expect(servedBy('/concept/dropdown-menu')).toBe('/index.html');
    expect(servedBy('/api/concepts')).toBe('/api');
    expect(servedBy('/assets/index-old.js')).toBeUndefined(); // the app's page, kept for a year as a script, would break it
  });

  it('keeps only the hashed assets for a year', () => {
    const cached = vercel.headers.filter((h) => h.headers.some((x) => x.key === 'Cache-Control')).map((h) => h.source);
    expect(cached).toEqual(['/assets/(.*)']);
  });

  it('lets no answer that failed be kept', async () => {
    const res = await request(createCatalogueApp()).get('/api/concepts/no-such-word').expect(404);
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('lists every published lesson in the sitemap', () => {
    const file = readFileSync(SITEMAP_FILE, 'utf8').replaceAll('\r\n', '\n');
    expect(file).toBe(sitemap(ALL_SEED_CONCEPTS.map((c) => c.slug)));
  });

  it('lets the CDN share the library when there are no accounts', async () => {
    for (const path of ['/api/domains', '/api/concepts', '/api/explore?search=menu', '/api/concepts/dropdown-menu']) {
      const res = await request(createCatalogueApp()).get(path).expect(200);
      expect(res.headers['cache-control'], path).toContain('s-maxage=300');
      expect(res.headers.vary ?? '', path).not.toMatch(/cookie/i); // Vercel stores nothing that varies by cookie
    }
    expect((await request(createCatalogueApp()).get('/api/auth/me')).headers['cache-control']).toBe('no-store, private');
  });
});
