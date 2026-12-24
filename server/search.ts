import { OTHER_NAMES } from './seed/otherNames.js';

/** The part of library search that the database version and the seed-file version share, so both agree on it. */

const SEARCH_STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with',
  'from', 'into', 'onto', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'it', 'its',
  'that', 'this', 'these', 'those', 'which', 'what', 'when', 'where', 'how', 'who', 'i',
  'want', 'need', 'like', 'make', 'get', 'something', 'thing', 'stuff', 'way', 'can', 'does',
]);

export function extractSearchTokens(rawQuery: string): string[] {
  const words = rawQuery
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !SEARCH_STOP_WORDS.has(w));
  return Array.from(new Set(words)).slice(0, 6);
}

export const wordsOf = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** shortcut: strips common endings only, use a real Snowball stemmer if searches start missing word forms. */
export function stem(word: string): string {
  if (word.length < 4 || word.endsWith('ss')) return word;
  for (const ending of ['ations', 'ation', 'ating', 'ated', 'ates', 'ate', 'ings', 'ing', 'ies', 'ed', 'es', 's', 'e', 'y']) {
    const base = word.slice(0, -ending.length);
    if (word.endsWith(ending) && base.length >= (ending.startsWith('at') ? 4 : 3)) {
      return base.replace(/([bdgklmnprt])\1$/, '$1'); // dropping -> drop
    }
  }
  return word;
}

/**
 * A regular expression, for JavaScript or PostgreSQL, that finds the text where a word starts: "art" in "clip art", not in "start".
 * Everything in the text is taken literally.
 */
export const wordStart = (text: string, boundary: string) =>
  `${/^[a-z0-9]/i.test(text) ? boundary : ''}${text.replace(/[\\^$.|?*+()[\]{}]/g, '\\$&')}`;

const british = (text: string) =>
  text
    .toLowerCase()
    .replace(/\b(col|behavi|fav)or/g, '$1our')
    .replace(/\bgray/g, 'grey')
    .replace(/\bcenter(s?)\b/g, 'centre$1')
    .replace(/(?<=\w{3}i)(?<!si)z(?=(e|es|ed|ing|ation)\b)/g, 's');

const american = (text: string) =>
  text
    .toLowerCase()
    .replace(/\b(col|behavi|fav)our/g, '$1or')
    .replace(/\bgrey/g, 'gray')
    .replace(/\bcentre(s?)\b/g, 'center$1')
    .replace(/(?<=\w{3}i)s(?=(e|es|ed|ing|ation)\b)/g, 'z');

/** The search in British and in American spelling: one entry when they are the same. */
export const spellings = (search: string): string[] => [...new Set([british(search), american(search)])];

/** What people type that no lesson lists as a name. */
const SEARCH_ONLY_NAMES: Record<string, string[]> = {
  'navigation-bar': ['Hamburger menu', 'Burger menu'],
  'dropdown-menu': ['Three dots menu', 'Context menu'],
  'load-more': ['Infinite scroll'],
  marquee: ['Scrolling logos'],
  'micro-interactions': ['Heart animation', 'Like button'],
};

export interface NamedLesson {
  slug: string;
  title: string;
}

const otherNames = (slug: string) => [...(OTHER_NAMES[slug] ?? []), ...(SEARCH_ONLY_NAMES[slug] ?? [])];

const nameKeys = new Map<string, string>();
/** A name reduced to what matters when comparing: British spelling, no word endings, no punctuation. */
function nameKey(name: string): string {
  let key = nameKeys.get(name);
  if (key === undefined) {
    key = ` ${wordsOf(british(name)).map(stem).join(' ')} `;
    nameKeys.set(name, key);
  }
  return key;
}

/**
 * Points for lessons whose title or other name is the search, or holds all of its words.
 * They outweigh every text score, so the obvious lesson comes first.
 */
export function namePoints(search: string, lessons: NamedLesson[]): Map<string, number> {
  const wanted = ` ${wordsOf(british(search)).map(stem).join(' ')} `;
  const words = extractSearchTokens(british(search)).map((w) => ` ${stem(w)} `);
  const points = new Map<string, number>();
  if (wanted.trim() === '') return points;
  const score = (name: string, exact: number, partly: number) => {
    const key = nameKey(name);
    if (key === wanted) return exact;
    return words.length > 0 && words.every((w) => key.includes(w)) ? partly : 0;
  };
  for (const { slug, title } of lessons) {
    const best = Math.max(score(title, 4000, 2000), ...otherNames(slug).map((name) => score(name, 3000, 1000)));
    if (best > 0) points.set(slug, best);
  }
  return points;
}

/** Edits between two words, counting two swapped letters as one. */
function distance(a: string, b: string): number {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let best = Math.min(rows[i - 1]![j]! + 1, row[j - 1]! + 1, rows[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, rows[i - 2]![j - 2]! + 1);
      row.push(best);
    }
    rows.push(row);
  }
  return rows[a.length]![b.length]!;
}

/** For a search that found nothing: the same with each unknown word replaced by the name it is nearly, or null. */
export function correctSpelling(search: string, lessons: NamedLesson[]): string | null {
  if (/[%_\\]/.test(search)) return null; // taken literally
  const known = new Set(lessons.flatMap((l) => [l.title, ...otherNames(l.slug)]).flatMap(wordsOf).filter((w) => w.length >= 4));
  const typed = search.toLowerCase();
  const corrected = typed.replace(/[a-z]{4,}/g, (word) => {
    if (known.has(word) || SEARCH_STOP_WORDS.has(word)) return word;
    let nearest = word;
    let least = word.length < 8 ? 2 : 3; // one edit in a short word, two in a long one
    for (const candidate of known) {
      if (Math.abs(candidate.length - word.length) >= least) continue;
      const edits = distance(word, candidate);
      if (edits < least) [nearest, least] = [candidate, edits];
    }
    return nearest;
  });
  return corrected === typed ? null : corrected;
}
