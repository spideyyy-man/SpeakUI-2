import { describe, expect, it } from 'vitest';
import { dueCount, makeQuestion, parseLog, pickRound, recordAnswer, type PracticeItem } from '../src/lib/practice';

/** Midnight, `days` after the evening of 20 March 2026: across the clock change in Europe. */
const EVENING = new Date(2026, 2, 20, 20, 0).getTime();
const dayStart = (days: number) => new Date(2026, 2, 20 + days).getTime();
const item = (slug: string, extra: Partial<PracticeItem> = {}): PracticeItem => ({
  slug,
  title: slug.toUpperCase(),
  plainIntent: `I want ${slug}`,
  vocabularyTerms: [`${slug} term`],
  difficulty: 'intermediate',
  importanceScore: 50,
  userProgressStatus: null,
  domain: { slug: 'ui-components' },
  ...extra,
});

describe('Practice scheduling', () => {
  it('waits longer after each right answer and starts over on a miss', () => {
    let log = recordAnswer({}, 'a', true, EVENING);
    expect(log.a).toEqual({ box: 1, due: dayStart(1) });
    log = recordAnswer(log, 'a', true, EVENING);
    expect(log.a).toEqual({ box: 2, due: dayStart(3) });
    log = recordAnswer(log, 'a', false, EVENING);
    expect(log.a).toEqual({ box: 0, due: EVENING });
    for (let i = 0; i < 20; i++) log = recordAnswer(log, 'a', true, EVENING);
    expect(log.a!.due).toBe(dayStart(35));
  });

  it('brings a known term back on its day, before terms never asked', () => {
    const unseen = ['b', 'c', 'd', 'e', 'f', 'g', 'h'].map((s) => item(s, { difficulty: 'foundational', importanceScore: 99 }));
    const items = [...unseen, item('a')];
    const log = recordAnswer({}, 'a', true, EVENING);
    const nextMorning = new Date(2026, 2, 21, 7, 0).getTime();
    expect(pickRound(items, log, nextMorning)[0]!.slug).toBe('a');
    expect(pickRound(items, log, EVENING + 1).map((i) => i.slug)).not.toContain('a');
  });

  it('asks missed terms first, then learned ones, then everyday ones, and leaves the rest alone', () => {
    const items = [
      item('everyday', { difficulty: 'foundational', importanceScore: 99 }),
      item('learned', { userProgressStatus: 'learned' }),
      item('missed'),
      item('resting', { userProgressStatus: 'learned' }),
      item('unseen'),
    ];
    const log = recordAnswer(recordAnswer({}, 'missed', false, 0), 'resting', true, 0);
    expect(pickRound(items, log, 1).map((i) => i.slug)).toEqual(['missed', 'learned', 'everyday', 'resting']);
    expect(pickRound(items, log, 1, 2)).toHaveLength(2);
    expect(dueCount(items, log, 1)).toBe(2); // missed and learned: not the everyday one nobody asked for, nor the resting one
  });

  it('survives a damaged log', () => {
    expect(parseLog(null)).toEqual({});
    expect(parseLog('{nope')).toEqual({});
    expect(parseLog('[1]')).toEqual({});
    expect(parseLog('{"a":{"box":2,"due":9},"b":{"box":-1,"due":9},"c":null}')).toEqual({ a: { box: 2, due: 9 } });
  });
});

describe('Practice questions', () => {
  const items = ['a', 'b', 'c', 'd', 'e'].map((s) => item(s));

  it('offers the right term among three others from the same domain', () => {
    const elsewhere = item('z', { domain: { slug: 'visual-effects' } });
    const q = makeQuestion(items[0]!, [...items, elsewhere])!;
    expect(q).toMatchObject({ kind: 'description', prompt: 'I want a', answer: 'A' });
    expect(q.choices).toHaveLength(4);
    expect(new Set(q.choices).size).toBe(4);
    expect(q.choices).toContain('A');
    expect(q.choices).not.toContain('Z');
  });

  it('asks for a key term by its definition, unless the definition gives it away', () => {
    const word = { term: 'Gutter', definition: 'The space between columns', aiPromptCue: '' };
    expect(makeQuestion(items[0]!, items, [word])).toMatchObject({ kind: 'definition', answer: 'Gutter' });
    expect(makeQuestion(items[0]!, items, [{ ...word, definition: 'A gutter is a gap' }])).toMatchObject({ kind: 'description' });
  });

  it('blanks the answer out of its own question, unless too little would be left', () => {
    const picker = item('date-picker', { title: 'Date Picker', plainIntent: 'I want people to choose a date from a little calendar' });
    expect(makeQuestion(picker, [...items, picker])!.prompt).toBe('I want people to choose a ____ from a little calendar');
    const short = { ...picker, plainIntent: 'a date box' };
    expect(makeQuestion(short, [...items, short])!.prompt).toBe('a date box');
  });

  it('prefers a key term whose definition does not hint at it', () => {
    const leaky = { term: 'Required Field', definition: 'A field that people must complete before sending', aiPromptCue: '' };
    const clean = { term: 'Gutter', definition: 'The space between columns', aiPromptCue: '' };
    for (const random of [() => 0, () => 0.99]) {
      expect(makeQuestion(items[0]!, items, [leaky, clean], random)!.answer).toBe('Gutter');
    }
    expect(makeQuestion(items[0]!, items, [leaky])!.prompt).toBe('A ____ that people must complete before sending');
  });

  it('asks nothing when there are too few terms to choose from', () => {
    expect(makeQuestion(items[0]!, items.slice(0, 3))).toBeNull();
  });
});
