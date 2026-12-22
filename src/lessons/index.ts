import type { Lesson } from './types';

const files = import.meta.glob<Record<string, unknown>>('./*.tsx', { eager: true });
const isLesson = (value: unknown): value is Lesson => typeof value === 'object' && value !== null && 'slug' in value && 'Stage' in value;

/** Every lesson exported from a file in this folder, by concept slug. Adding the file is enough to register it. */
export const LESSONS: Record<string, Lesson> = Object.fromEntries(
  Object.values(files)
    .flatMap((file) => Object.values(file))
    .filter(isLesson)
    .map((l) => [l.slug, l])
);

export function getLesson(slug: string): Lesson | null {
  return LESSONS[slug] ?? null;
}
