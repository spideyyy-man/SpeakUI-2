/**
 * After the build: one HTML file per lesson and path, so a shared link and a crawler get the page's own name and
 * definition instead of the home page's. Vercel serves dist/concept/<slug>/index.html before the catch-all rewrite.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_SEED_CONCEPTS } from '../server/seed/index';
import { OTHER_NAMES } from '../server/seed/otherNames';
import { PATHS } from '../src/lib/paths';

const SITE = 'https://speakui-2.vercel.app';

export interface PageHead {
  url: string;
  title: string;
  description: string;
  /** Read by visitors and crawlers without JavaScript. */
  body: string[];
  jsonLd?: object;
}

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Replaces exactly one match: if index.html changes shape, the build fails instead of shipping the wrong head. */
function swap(html: string, pattern: RegExp, to: string): string {
  if (html.match(new RegExp(pattern.source, 'g'))?.length !== 1) throw new Error(`index.html should have one ${pattern}`);
  return html.replace(pattern, () => to);
}

export function withHead(html: string, page: PageHead): string {
  const [title, description] = [escape(page.title), escape(page.description)];
  const url = escape(SITE + page.url);
  let out = swap(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = swap(out, /<meta\s+name="description"[^>]*>/, `<meta name="description" content="${description}" />`);
  out = swap(out, /<meta\s+property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`);
  out = swap(out, /<meta\s+property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`);
  out = swap(out, /<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
  const jsonLd = page.jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(page.jsonLd).replaceAll('<', '\\u003c')}</script>`
    : '';
  out = swap(out, /<\/head>/, `<link rel="canonical" href="${url}" />${jsonLd}</head>`);
  const body = `<h1>${title}</h1>${page.body.map((p) => `<p>${escape(p)}</p>`).join('')}`;
  return swap(out, /<div id="root"><\/div>/, `<div id="root"></div><noscript>${body}</noscript>`);
}

export function pageHeads(): PageHead[] {
  const lessons = ALL_SEED_CONCEPTS.filter((c) => c.isPublished && !c.isArchived).map((c): PageHead => {
    const url = `/concept/${c.slug}`;
    const alsoCalled = OTHER_NAMES[c.slug] ?? [];
    return {
      url,
      title: `${c.title} · SpeakUI`,
      description: c.shortDescription,
      body: [c.shortDescription, ...(alsoCalled.length ? [`Also called: ${alsoCalled.join(', ')}.`] : []), c.fullExplanation, c.usageContext],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'DefinedTerm',
        name: c.title,
        alternateName: alsoCalled,
        description: c.shortDescription,
        url: SITE + url,
        inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'SpeakUI', url: `${SITE}/explore` },
      },
    };
  });
  const paths = PATHS.map((p): PageHead => ({ url: `/paths/${p.id}`, title: `${p.title} · SpeakUI`, description: p.promise, body: [p.promise] }));
  return [...lessons, ...paths];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = path.resolve(process.argv[2] ?? 'dist');
  const html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  const pages = pageHeads();
  for (const page of pages) {
    const dir = path.join(dist, page.url);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'index.html'), withHead(html, page));
  }
  console.log(`Wrote ${pages.length} page heads`);
}
