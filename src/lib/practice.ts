import type { ExploreConceptItemDTO, VocabularyItem } from '@shared/types';

/** How well a term is sitting: the box rises with each right answer and falls to 0 on a miss. */
export interface PracticeRecord {
  box: number;
  due: number;
}
export type PracticeLog = Record<string, PracticeRecord>;
export type PracticeItem = Pick<
  ExploreConceptItemDTO,
  'slug' | 'title' | 'plainIntent' | 'vocabularyTerms' | 'difficulty' | 'importanceScore' | 'userProgressStatus'
> & { domain: Pick<ExploreConceptItemDTO['domain'], 'slug'> };

export interface PracticeQuestion {
  slug: string;
  kind: 'description' | 'definition';
  prompt: string;
  answer: string;
  choices: string[];
}

export const ROUND_SIZE = 6;
/** Days until a term is asked again, by box. A miss (box 0) may come back in the very next round. */
const WAIT = [0, 1, 3, 7, 16, 35];

export function recordAnswer(log: PracticeLog, slug: string, right: boolean, now: number): PracticeLog {
  const box = right ? Math.min((log[slug]?.box ?? 0) + 1, WAIT.length - 1) : 0;
  // Due from the start of that day where the learner is, so practising a little earlier tomorrow still counts.
  const due = new Date(now);
  if (box > 0) {
    due.setDate(due.getDate() + WAIT[box]!);
    due.setHours(0, 0, 0, 0);
  }
  return { ...log, [slug]: { box, due: due.getTime() } };
}

/** Reads a saved log, dropping anything that is not one: storage can hold an old or edited value. */
export function parseLog(raw: string | null): PracticeLog {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (typeof value !== 'object' || value === null) return {};
    return Object.fromEntries(
      Object.entries(value as Record<string, Partial<PracticeRecord> | null>).filter(
        ([, r]) => Number.isInteger(r?.box) && r!.box! >= 0 && Number.isFinite(r?.due)
      )
    ) as PracticeLog;
  } catch {
    return {};
  }
}

/** 0 missed, 1 due for another look, 2 learned but never asked, 3 everyday and never asked, 4 not due yet. */
function tier(item: PracticeItem, log: PracticeLog, now: number): number {
  const record = log[item.slug];
  if (record) return record.box === 0 ? 0 : record.due <= now ? 1 : 4;
  return item.userProgressStatus === 'learned' ? 2 : 3;
}

/** How many of the learner's own words are ready to be asked. */
export const dueCount = (items: PracticeItem[], log: PracticeLog, now: number): number =>
  items.filter((i) => tier(i, log, now) <= 2).length;

/** Missed terms first, then those due for another look, then learned ones never asked, then everyday ones, then the rest by due date. */
export function pickRound<T extends PracticeItem>(items: T[], log: PracticeLog, now: number, size = ROUND_SIZE): T[] {
  return items
    .filter((i) => i.userProgressStatus !== null || i.difficulty === 'foundational' || log[i.slug])
    .sort(
      (a, b) =>
        tier(a, log, now) - tier(b, log, now) ||
        (log[a.slug]?.due ?? 0) - (log[b.slug]?.due ?? 0) ||
        b.importanceScore - a.importanceScore
    )
    .slice(0, size);
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function shuffled<T>(list: T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** The words of a name that would give it away: long enough to mean something, and without a plural s. */
const tellingWords = (name: string) => (name.toLowerCase().match(/[a-z]{4,}/g) ?? []).map((w) => w.replace(/(?<=...[^s])s$/, ''));

/** The text with the answer's own words blanked, or as it was when too little would be left to go on. */
function withoutAnswer(text: string, answer: string): string {
  const words = tellingWords(answer);
  if (words.length === 0) return text;
  const hidden = text.replace(new RegExp(`\\b(${words.join('|')})[a-z]*`, 'gi'), '____');
  return (hidden.match(/[a-z]{4,}/gi) ?? []).length >= 3 ? hidden : text;
}

/**
 * Asks for a concept by its plain description, or for one of its key terms when given its vocabulary.
 * Wrong choices come from the same domain. Null when that domain has too few terms to choose from.
 */
export function makeQuestion(
  item: PracticeItem,
  items: PracticeItem[],
  vocabulary: VocabularyItem[] = [],
  random: () => number = Math.random
): PracticeQuestion | null {
  // A definition that says its own term, or a term that is just the concept's title, would answer itself.
  const usable = shuffled(vocabulary, random).filter(
    (v) => !v.definition.toLowerCase().includes(v.term.toLowerCase()) && !same(v.term, item.title)
  );
  const term = usable.find((v) => withoutAnswer(v.definition, v.term) === v.definition) ?? usable[0];
  const answer = term?.term ?? item.title;
  const neighbours = items.filter((i) => i.domain.slug === item.domain.slug && i.slug !== item.slug);
  const pool = neighbours.flatMap((i) => (term ? i.vocabularyTerms : [i.title]));
  const wrong: string[] = [];
  for (const candidate of shuffled(pool, random)) {
    if (wrong.length === 3) break;
    // The concept's other key terms could be right too, so they are never offered as wrong ones.
    const taken = [answer, ...wrong, ...(term ? item.vocabularyTerms : [])];
    if (!taken.some((t) => same(t, candidate))) wrong.push(candidate);
  }
  if (wrong.length < 3) return null;
  return {
    slug: item.slug,
    kind: term ? 'definition' : 'description',
    prompt: withoutAnswer(term?.definition ?? item.plainIntent, answer),
    answer,
    choices: shuffled([answer, ...wrong], random),
  };
}
