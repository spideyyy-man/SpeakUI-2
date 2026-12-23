import { describe, expect, it } from 'vitest';
import { correctSpelling, namePoints, spellings, wordStart } from '../server/search';
import { ALL_SEED_CONCEPTS } from '../server/seed/index';
import { OTHER_NAMES } from '../server/seed/otherNames';
import { loadLesson } from '../src/lessons';

const first = (search: string) =>
  [...namePoints(search, ALL_SEED_CONCEPTS)].sort(([, a], [, b]) => b - a)[0]?.[0];

describe('Searching by name', () => {
  it('knows every other name a lesson teaches', async () => {
    const taught = await Promise.all(
      ALL_SEED_CONCEPTS.map(async ({ slug }) => [slug, (await loadLesson(slug))?.name.alsoCalled] as const)
    );
    expect(OTHER_NAMES, 'run `npm run lesson -- publish`, or add the name to server/seed/otherNames.ts').toEqual(Object.fromEntries(taught));
  });

  it.each([
    ['snackbar', 'toast-notification'],
    ['OTP', 'one-time-code'],
    ['hamburger', 'navigation-bar'],
    ['kebab menu', 'dropdown-menu'],
    ['autocomplete', 'combobox'],
    ['drawers', 'bottom-sheet'],
  ])('finds "%s"', (search, slug) => {
    expect(first(search)).toBe(slug);
  });

  it('treats both spellings alike', () => {
    expect(spellings('Grey centre')).toEqual(['grey centre', 'gray center']);
    expect(spellings('customize colors')).toEqual(['customise colours', 'customize colors']);
    expect(spellings('resize noise')).toEqual(['resize noise']);
    expect(namePoints('color picker', ALL_SEED_CONCEPTS)).toEqual(namePoints('colour picker', ALL_SEED_CONCEPTS));
  });

  it('mends a slip, and leaves words it knows or cannot place', () => {
    expect(correctSpelling('dropdwon', ALL_SEED_CONCEPTS)).toBe('dropdown');
    expect(correctSpelling('accordian', ALL_SEED_CONCEPTS)).toBe('accordion');
    expect(correctSpelling('dropdown', ALL_SEED_CONCEPTS)).toBeNull();
    expect(correctSpelling('zzqqxx', ALL_SEED_CONCEPTS)).toBeNull();
    expect(correctSpelling('%dropdwon', ALL_SEED_CONCEPTS)).toBeNull();
  });

  it('matches where a word starts, and takes the search literally', () => {
    const matches = (search: string, text: string) => new RegExp(wordStart(search, '\\b')).test(text);
    expect(matches('art', 'clip art')).toBe(true);
    expect(matches('art', 'start')).toBe(false);
    expect(matches('a.t', 'art')).toBe(false);
    expect(matches('(c++', 'say (c++)')).toBe(true);
  });
});
