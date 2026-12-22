import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { AdminConceptUpsertInput } from '../shared/types';
import type { Lesson } from '../src/lessons/types';

/** Where a lesson lives. Shared by the `npm run lesson` command and the generic lesson test. */
export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const WORK = path.join(ROOT, '.lessons');
const CONCEPTS = path.join(ROOT, 'server', 'seed', 'concepts');
const LESSONS = path.join(ROOT, 'src', 'lessons');

export const conceptFile = (slug: string) => path.join(CONCEPTS, `${slug}.json`);
export const newLessonFile = (slug: string) => path.join(LESSONS, `${camel(slug)}.tsx`);
export const camel = (slug: string) => slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

export const addedSlugs = () =>
  readdirSync(CONCEPTS)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5));

export const readConcept = (slug: string) => JSON.parse(readFileSync(conceptFile(slug), 'utf8')) as AdminConceptUpsertInput;

/** Every lesson file with its source, keyed by the slug it teaches. */
export function lessonSources(): Map<string, { file: string; source: string }> {
  const found = new Map<string, { file: string; source: string }>();
  for (const name of readdirSync(LESSONS).filter((f) => f.endsWith('.tsx'))) {
    const file = path.join(LESSONS, name);
    const source = readFileSync(file, 'utf8');
    const slug = /^\s*slug: '([a-z0-9-]+)'/m.exec(source)?.[1];
    if (slug) found.set(slug, { file, source });
  }
  return found;
}

export async function loadLesson(slug: string): Promise<Lesson> {
  const entry = lessonSources().get(slug);
  if (!entry) throw new Error(`No lesson file teaches "${slug}"`);
  const exports = Object.values((await import(pathToFileURL(entry.file).href)) as Record<string, unknown>);
  const lesson = exports.find((e): e is Lesson => typeof e === 'object' && e !== null && 'Stage' in e);
  if (!lesson) throw new Error(`${entry.file} does not export a lesson`);
  return lesson;
}

/** The names a lesson must keep back until its Name step. */
export function secretWords(lesson: Lesson): RegExp {
  const term = lesson.name.say.replace(/^(That[’']s|Those are|This is)(\s+called)?\s+(an?\s+|the\s+)?/i, '').replace(/\.$/, '');
  const words = [term, ...lesson.name.alsoCalled].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![\\w-])(${words.join('|')})s?(?![\\w-])`, 'i');
}
