import { describe, expect, it } from 'vitest';
import type { Beat } from '../src/lessons/types';
import { mergePractice } from '../src/lib/backup';
import { parseLessonStep } from '../src/lib/lessonStep';
import { recordAnswer } from '../src/lib/practice';

describe('A saved place in a lesson', () => {
  const beats = [
    { id: 'try', kind: 'choice', options: [{}, {}] },
    { id: 'name', kind: 'name' },
    { id: 'save', kind: 'save' },
  ] as unknown as Beat[];

  it('comes back as it was', () => {
    const step = { idx: 1, furthest: 2, outcomes: { try: { key: '1' } } };
    expect(parseLessonStep(JSON.stringify(step), beats)).toEqual(step);
  });

  it('is dropped when the lesson no longer has it, or it is not a place at all', () => {
    for (const raw of [null, 'x', '3', '{}', '{"idx":2,"furthest":1}', '{"idx":0,"furthest":3}', '{"idx":-1,"furthest":0}']) {
      expect(parseLessonStep(raw, beats), String(raw)).toBeNull();
    }
    const gone = { idx: 1, furthest: 1, outcomes: { try: { key: '7' }, old: { key: '0' } } };
    expect(parseLessonStep(JSON.stringify(gone), beats)).toEqual({ idx: 1, furthest: 1, outcomes: {} });
  });
});

describe('Two practice logs in one', () => {
  it('keeps the newer practice of a word, right or wrong, and every word only one has', () => {
    const monday = recordAnswer({}, 'tabs', true, new Date(2026, 2, 2, 12).getTime());
    const friday = recordAnswer(monday, 'tabs', false, new Date(2026, 2, 6, 12).getTime());
    const other = recordAnswer({}, 'toast', true, new Date(2026, 2, 3, 12).getTime());
    expect(mergePractice(monday, { ...friday, ...other })).toEqual({ ...friday, ...other });
    expect(mergePractice(friday, monday)).toEqual(friday);
  });
});
