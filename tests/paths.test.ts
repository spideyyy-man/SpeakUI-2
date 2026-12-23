import { describe, expect, it } from 'vitest';
import { ALL_SEED_CONCEPTS } from '../server/seed/index';
import { PATHS } from '../src/lib/paths';

describe('Curated paths', () => {
  it('only stop at published concepts, once each, and say why', () => {
    const published = new Set(ALL_SEED_CONCEPTS.map((c) => c.slug));
    for (const path of PATHS) {
      const stops = path.stops.map((s) => s.slug);
      expect(stops.filter((slug) => !published.has(slug)), path.id).toEqual([]);
      expect(new Set(stops).size, path.id).toBe(stops.length);
      expect(path.stops.every((s) => s.why.trim().length > 0), path.id).toBe(true);
    }
  });

  it('have addresses of their own', () => {
    expect(new Set(PATHS.map((p) => p.id)).size).toBe(PATHS.length);
    expect(PATHS.every((p) => /^[a-z-]+$/.test(p.id))).toBe(true);
  });
});
