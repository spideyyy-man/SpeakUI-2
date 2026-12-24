import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pageHeads, withHead } from '../scripts/prerender';

const html = readFileSync('index.html', 'utf8');

describe('Page heads written after the build', () => {
  it('gives a lesson its own title, description, address and definition', () => {
    const page = pageHeads().find((p) => p.url === '/concept/dropdown-menu')!;
    const out = withHead(html, page);
    expect(out).toContain('<title>Dropdown Menu · SpeakUI</title>');
    expect(out).toContain('<link rel="canonical" href="https://speakui-2.vercel.app/concept/dropdown-menu" />');
    expect(out).toContain('property="og:url" content="https://speakui-2.vercel.app/concept/dropdown-menu"');
    expect(out).not.toContain('You already have ideas');
    expect(out).toContain('"@type":"DefinedTerm"');
    expect(out).toContain('<div id="root"></div><noscript><h1>Dropdown Menu');
  });

  it('covers every lesson, and escapes what it writes', () => {
    expect(pageHeads().filter((p) => p.url.startsWith('/concept/')).length).toBeGreaterThanOrEqual(180);
    const out = withHead(html, { url: '/x', title: 'A "b" <c> $&', description: 'd', body: ['</noscript><script>'], jsonLd: { a: '</script>' } });
    expect(out).toContain('<title>A &quot;b&quot; &lt;c&gt; $&amp;</title>');
    expect(out).not.toContain('<p></noscript>');
    expect(out).toContain('\\u003c/script>');
  });

  it('refuses a page it no longer recognises', () => {
    expect(() => withHead('<html></html>', pageHeads()[0]!)).toThrow(/index\.html/);
  });
});
