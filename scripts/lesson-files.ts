import { existsSync, readFileSync, readdirSync } from 'node:fs';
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
export const recipeFile = (slug: string) => path.join(ROOT, 'src', 'recipes', `${slug}.html`);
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

/** What stops a recipe from being pasted anywhere, or from running in the lesson's sandboxed preview. */
export function recipeProblems(slug: string): string[] {
  if (!existsSync(recipeFile(slug))) return ['missing'];
  const text = readFileSync(recipeFile(slug), 'utf8').replaceAll('\r\n', '\n').trimEnd();
  const problems: string[] = [];
  if (!/^<!-- .+: .+ -->\n<style>/.test(text)) problems.push('must open with "<!-- Title: what to notice -->" and then <style>');
  if (text.split('<style>').length !== 2) problems.push('must have exactly one <style>');
  const scripts = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);
  if (/<script\s/.test(text) || scripts.length > 1) problems.push('may have one plain <script>');
  if (scripts.length === 1 && !text.endsWith('</script>')) problems.push('the <script> must come last');
  for (const script of scripts) {
    try {
      new Function(script); // parsed, never called
    } catch (err) {
      problems.push(`script: ${(err as Error).message}`);
    }
  }
  const css = /<style>([\s\S]*?)<\/style>/.exec(text)?.[1] ?? '';
  if (css.split('{').length !== css.split('}').length) problems.push('CSS braces do not match');
  if (text.includes('TODO')) problems.push('still has a TODO');
  // A comment may name what a real product would use instead. An address on the network is caught by the browser test.
  const banned = text
    .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g, '')
    .match(/console\.|(?:local|session)Storage|document\.cookie|\b(?:alert|fetch|eval|import)\(|XMLHttp|WebSocket|sendBeacon|window\.(?:open|parent|top)|postMessage|\blocation\.|<iframe|<link|\bsrc="(?!data:|\$\{)/g);
  if (banned) problems.push(`must not use: ${[...new Set(banned)].join(', ')}`);
  const lines = text.split('\n').length;
  if (lines > 120) problems.push(`${lines} lines; keep it to 120`);
  return problems;
}

/** Every other name the lessons teach, for the server's search, which cannot load the lesson files itself. */
export const OTHER_NAMES_FILE = path.join(ROOT, 'server', 'seed', 'otherNames.ts');
export const otherNamesModule = (names: Array<readonly [slug: string, alsoCalled: string[]]>) =>
  `/** Every other name the lessons teach (their "alsoCalled"), so search finds them. Written by \`npm run lesson -- publish\`. */
export const OTHER_NAMES: Record<string, string[]> = ${JSON.stringify(Object.fromEntries([...names].sort(([a], [b]) => (a < b ? -1 : 1))), null, 2)};
`;

export const SITEMAP_FILE = path.join(ROOT, 'public', 'sitemap.xml');
export const sitemap = (slugs: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'explore', 'paths', 'practice', ...[...slugs].sort().map((slug) => `concept/${slug}`)]
    .map((page) => `  <url><loc>https://speakui-2.vercel.app/${page}</loc></url>`)
    .join('\n')}
</urlset>
`;

/** The names a lesson must keep back until its Name step. */
export function secretWords(lesson: Lesson): RegExp {
  const term = lesson.name.say.replace(/^(That[’']s|Those are|This is)(\s+called)?\s+(an?\s+|the\s+)?/i, '').replace(/\.$/, '');
  const words = [term, ...lesson.name.alsoCalled].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![\\w-])(${words.join('|')})s?(?![\\w-])`, 'i');
}
