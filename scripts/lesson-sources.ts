import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { WORK } from './lesson-files';

/**
 * Public component libraries, read through the shadcn registry format they all publish. To add one, add a line:
 * https://ui.shadcn.com/r/registries.json lists several hundred. Their code is only ever read as text, never run or copied.
 */
const LIBRARIES: Array<{ name: string; index: string; item: string }> = [
  { name: 'shadcn/ui', index: 'https://ui.shadcn.com/r/index.json', item: 'https://ui.shadcn.com/r/styles/new-york-v4/{name}.json' },
  { name: 'Magic UI', index: 'https://magicui.design/r/registry.json', item: 'https://magicui.design/r/{name}.json' },
  { name: 'React Bits', index: 'https://reactbits.dev/r/registry.json', item: 'https://reactbits.dev/r/{name}.json' },
  { name: 'Motion Primitives', index: 'https://motion-primitives.com/c/registry.json', item: 'https://motion-primitives.com/c/{name}.json' },
  { name: 'Aceternity UI', index: 'https://ui.aceternity.com/registry/registry.json', item: 'https://ui.aceternity.com/registry/{name}.json' },
  { name: 'Cult UI', index: 'https://cult-ui.com/r/registry.json', item: 'https://cult-ui.com/r/{name}.json' },
  { name: 'Kibo UI', index: 'https://www.kibo-ui.com/r/registry.json', item: 'https://www.kibo-ui.com/r/{name}.json' },
  { name: 'Animate UI', index: 'https://animate-ui.com/r/registry.json', item: 'https://animate-ui.com/r/{name}.json' },
  { name: 'HextaUI', index: 'https://hextaui.com/r/registry.json', item: 'https://hextaui.com/r/{name}.json' },
  { name: 'Intent UI', index: 'https://intentui.com/r/registry.json', item: 'https://intentui.com/r/{name}' },
];
/** 21st.dev asks agents to read its markdown pages; its /r/ and /api/ code endpoints need an account key, so they are not used. */
const CATEGORY_21ST = 'https://21st.dev/community/components/s/';

const DAY = 86_400_000;
const ItemSchema = z.object({
  name: z.string(),
  type: z.string().optional(),
  title: z.string().nullish(),
  description: z.string().nullish(),
});
const IndexSchema = z.union([z.array(ItemSchema), z.object({ items: z.array(ItemSchema) }).transform((r) => r.items)]);
const CodeSchema = z.object({
  dependencies: z.array(z.string()).nullish(),
  files: z.array(z.object({ content: z.string().nullish() })).nullish(),
});

interface Item {
  library: string;
  name: string;
  words: string[];
  title: string;
  description: string;
  url: string;
}

/** Downloads a page once a day. */
async function get(url: string): Promise<string> {
  const file = path.join(WORK, 'cache', createHash('sha1').update(url).digest('hex'));
  if (existsSync(file) && Date.now() - statSync(file).mtimeMs < DAY) return readFileSync(file, 'utf8');
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': 'speakui-lesson-pipeline' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  return text;
}

/** "LogoLoop-TS-TW" → logo, loop. Plurals fold together so "tabs" and "tab" count as one idea. */
export const toWords = (name: string) =>
  name
    .replace(/-(JS|TS)-(CSS|TW)$/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !/^\d+$/.test(w))
    .map((w) => (/(ch|sh|x|ss)es$/.test(w) ? w.slice(0, -2) : w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w));

/** Outside text, flattened to one short line before it goes anywhere near a brief. */
const line = (text: string | null | undefined, max = 140) => (text ?? '').replace(/[\s`<>]+/g, ' ').trim().slice(0, max);

export async function loadCatalog(): Promise<{ items: Item[]; unavailable: string[] }> {
  const unavailable: string[] = [];
  const lists = await Promise.all(
    LIBRARIES.map(async (lib) => {
      try {
        const seen = new Set<string>();
        return IndexSchema.parse(JSON.parse(await get(lib.index)))
          .filter((i) => !i.type || /:(ui|component|block)$/.test(i.type))
          .map((i) => ({
            library: lib.name,
            name: line(i.name, 80),
            words: toWords(i.name),
            title: line(i.title, 80),
            description: line(i.description),
            url: lib.item.replace('{name}', encodeURIComponent(i.name)),
          }))
          .filter((i) => i.words.length > 0 && !seen.has(i.words.join(' ')) && seen.add(i.words.join(' ')));
      } catch (err) {
        unavailable.push(`${lib.name} (${err instanceof Error ? err.message.split('\n')[0] : 'unreadable'})`);
        return [];
      }
    })
  );
  return { items: lists.flat(), unavailable };
}

/** Words that describe how a component is sold or built, not what it is. */
const FILLER = new Set(
  ('animated animation animate motion effect ui demo example custom simple basic advanced modern new pro primitive component block section ' +
    'base radix react shadcn magic hero landing page app default group item list view box container content panel text button card icon image ' +
    'background bg with and for the of in on to by 3d 2d up down left right top bottom size color black white dark light').split(' ')
);

/** UI ideas that several libraries ship, by how many of them do, leaving out the ones already taught. */
export async function findGaps(taught: Set<string>, minLibraries = 3) {
  const { items, unavailable } = await loadCatalog();
  const libraries = new Map<string, Set<string>>();
  for (const item of items) {
    const ideas = new Set([...item.words, ...item.words.slice(1).map((w, i) => `${item.words[i]} ${w}`)]);
    for (const idea of ideas) {
      const parts = idea.split(' ');
      if (parts.every((p) => FILLER.has(p)) || parts.some((p) => taught.has(p)) || (parts.length === 1 && FILLER.has(idea))) continue;
      libraries.set(idea, (libraries.get(idea) ?? new Set()).add(item.library));
    }
  }
  const gaps = [...libraries]
    .map(([idea, libs]) => ({ idea, count: libs.size }))
    .filter((g) => g.count >= minLibraries)
    .sort((a, b) => b.count - a.count || a.idea.localeCompare(b.idea));
  return { gaps, unavailable };
}

/** The few facts worth knowing about someone else's implementation: what it exposes, how it moves, what it forgets. */
function facts(code: string): string {
  const unique = (re: RegExp) => [...new Set([...code.matchAll(re)].map((m) => line(m[1] ?? m[0], 48)))];
  const options = unique(/^\s{2,4}([a-zA-Z]+ = (?:-?[\d.]+|true|false|["'][^"'\n]{1,24}["'])),?$/gm).slice(0, 8);
  const moves = unique(/(cubic-bezier\([^)]*\)|ease: ?["'][\w-]+["']|duration-\d+|translate[XYZ3d]*\([^)]{1,24}\))/g).slice(0, 5);
  const roles = unique(/\b(role|aria-[a-z]+)=/g).slice(0, 6);
  return [
    options.length > 0 && `options: ${options.join(', ')}`,
    moves.length > 0 && `movement: ${moves.join(', ')}`,
    roles.length > 0 ? `accessibility: ${roles.join(', ')}` : 'accessibility: nothing declared',
    /prefers-reduced-motion|useReducedMotion|motion-reduce|motion-safe/.test(code) ? 'respects reduced motion' : 'ignores reduced motion',
  ]
    .filter(Boolean)
    .join('; ');
}

/** A short, text-only digest of how other libraries build this idea. */
export async function references(slug: string): Promise<{ lines: string[]; unavailable: string[] }> {
  const wanted = toWords(slug);
  const { items, unavailable } = await loadCatalog();
  const score = (i: Item) => {
    const hits = wanted.filter((w) => i.words.includes(w)).length;
    // Fewer spare words in the name means closer to the bare idea.
    return hits === 0 ? 0 : hits * 10 - (i.words.length - hits);
  };
  const best = new Map<string, Item>();
  for (const item of [...items].sort((a, b) => score(b) - score(a))) {
    if (score(item) > 0 && !best.has(item.library)) best.set(item.library, item);
  }
  const lines = await Promise.all(
    [...best.values()].slice(0, 5).map(async (item) => {
      const about = `- ${item.library}: ${item.title || item.name}${item.description ? `. ${item.description}` : ''} (${item.url})`;
      try {
        const { files } = CodeSchema.parse(JSON.parse(await get(item.url)));
        return `${about}\n  ${facts((files ?? []).map((f) => f.content ?? '').join('\n'))}`;
      } catch {
        return about;
      }
    })
  );

  for (const name of new Set([slug, ...wanted])) {
    try {
      const page = await get(`${CATEGORY_21ST}${name}.md`);
      const total = /(\d[\d,]*) components? available/.exec(page)?.[1];
      const titles = [...new Set([...page.matchAll(/^- \[([^\]]+)\]/gm)].map((m) => line(m[1], 40)))].slice(0, 12);
      if (titles.length > 0) lines.push(`- 21st.dev: ${total ?? titles.length} community versions, e.g. ${titles.join(', ')} (${CATEGORY_21ST}${name})`);
      break;
    } catch {
      // No category by that name; try the next word.
    }
  }
  return { lines, unavailable };
}
