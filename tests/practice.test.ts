import { describe, expect, it } from 'vitest';
import { makeQuestion, parseLog, pickRound, recordAnswer, type PracticeItem } from '../src/lib/practice';

const DAY = 86_400_000;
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
    let log = recordAnswer({}, 'a', true, 0);
    expect(log.a).toEqual({ box: 1, due: DAY });
    log = recordAnswer(log, 'a', true, 0);
    expect(log.a).toEqual({ box: 2, due: 3 * DAY });
    log = recordAnswer(log, 'a', false, 5);
    expect(log.a).toEqual({ box: 0, due: 5 });
    for (let i = 0; i < 20; i++) log = recordAnswer(log, 'a', true, 0);
    expect(log.a!.due).toBe(35 * DAY);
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

  it('asks nothing when there are too few terms to choose from', () => {
    expect(makeQuestion(items[0]!, items.slice(0, 3))).toBeNull();
  });
});
