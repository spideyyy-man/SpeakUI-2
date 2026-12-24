import { describe, expect, it } from 'vitest';
import { ALL_SEED_CONCEPTS } from '../server/seed/index';
import { CONFUSABLE, confusedWith } from '../src/lib/confusable';

describe('Easily confused words', () => {
  it('names real lessons by their real titles, each pair once', () => {
    const titles = new Map(ALL_SEED_CONCEPTS.map((c) => [c.slug, c.title]));
    for (const [slug, title] of CONFUSABLE.flatMap((c) => c.words)) expect(title, slug).toBe(titles.get(slug));
    const pairs = CONFUSABLE.map((c) => c.words.map((w) => w[0]).sort().join(' '));
    expect(new Set(pairs).size).toBe(pairs.length);
    for (const c of CONFUSABLE) expect(c.words[0][0]).not.toBe(c.words[1][0]);
  });

  it('is found from either side', () => {
    expect(confusedWith('pagination').map((w) => w.slug)).toEqual(['load-more']);
    expect(confusedWith('load-more').map((w) => w.slug)).toEqual(['pagination']);
    expect(confusedWith('nothing-here')).toEqual([]);
  });
});
