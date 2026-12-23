import type { Beat } from '@/lessons/types';

export interface LessonStep {
  idx: number;
  furthest: number;
  outcomes: Record<string, { key: string; note?: string }>;
}

export const LESSON_STEP_PREFIX = 'speakui_lesson_';

/** Reads a saved place, or null when it does not fit the lesson as it is now: an update may have changed its steps. */
export function parseLessonStep(raw: string | null, beats: Beat[]): LessonStep | null {
  let saved: Partial<LessonStep> | null;
  try {
    saved = JSON.parse(raw ?? 'null') as Partial<LessonStep> | null;
  } catch {
    return null;
  }
  const { idx, furthest } = saved ?? {};
  if (!Number.isInteger(idx) || !Number.isInteger(furthest)) return null;
  if (idx! < 0 || idx! > furthest! || furthest! >= beats.length) return null;
  const outcomes: LessonStep['outcomes'] = {};
  for (const beat of beats) {
    const outcome = saved?.outcomes?.[beat.id];
    if (typeof outcome?.key !== 'string') continue;
    if (beat.kind === 'choice' && !beat.options[Number(outcome.key)]) continue;
    outcomes[beat.id] = { key: outcome.key, note: typeof outcome.note === 'string' ? outcome.note : undefined };
  }
  return { idx: idx!, furthest: furthest!, outcomes };
}

/** The place in a lesson, kept for this tab only, so a reload or a look elsewhere does not cost the learner their step. */
export function readLessonStep(slug: string, beats: Beat[]): LessonStep | null {
  try {
    return parseLessonStep(window.sessionStorage.getItem(LESSON_STEP_PREFIX + slug), beats);
  } catch {
    return null;
  }
}

/** Null forgets it. */
export function saveLessonStep(slug: string, step: LessonStep | null): void {
  try {
    if (step) window.sessionStorage.setItem(LESSON_STEP_PREFIX + slug, JSON.stringify(step));
    else window.sessionStorage.removeItem(LESSON_STEP_PREFIX + slug);
  } catch {
    // Storage is blocked: the lesson starts from the first step next time.
  }
}
