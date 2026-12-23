import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { recipeProblems } from '../scripts/lesson-files';
import { ALL_SEED_CONCEPTS } from '../server/seed/index';
import { hasLesson, loadLesson } from '../src/lessons';
import { PREVIEW_SANDBOX, previewDocument, recipeNote } from '../src/lib/recipePreview';

const slugs = ALL_SEED_CONCEPTS.map((c) => c.slug);

describe('What every published concept comes with', () => {
  it('has a recipe that follows the rules', () => {
    const problems = slugs.flatMap((slug) => recipeProblems(slug).map((p) => `${slug}: ${p}`));
    expect(problems).toEqual([]);
  });

  it('has no recipe without a concept to show it', () => {
    const drafts = new Set(readdirSync(path.resolve('server/seed/concepts')).map((f) => f.replace(/\.json$/, '')));
    const extra = readdirSync(path.resolve('src/recipes'))
      .map((f) => f.replace(/\.html$/, ''))
      .filter((slug) => !slugs.includes(slug) && !drafts.has(slug));
    expect(extra).toEqual([]);
  });

  it('has a lesson the app can find by its slug', async () => {
    const found = await Promise.all(slugs.map(async (slug) => (await loadLesson(slug))?.slug));
    expect(found).toEqual(slugs);
    expect(hasLesson('nothing-like-this')).toBe(false);
    expect(await loadLesson('nothing-like-this')).toBeNull();
  });
});

describe('The recipe preview', () => {
  it('may run scripts and nothing else', () => {
    expect(PREVIEW_SANDBOX).toBe('allow-scripts');
    expect(previewDocument('<p>hi</p>')).toContain("default-src 'none'");
    expect(previewDocument('<p>hi</p>')).toContain('<p>hi</p>');
  });

  it('reads the note from the first line', () => {
    expect(recipeNote('<!-- Badge: notice the count -->\n<style>')).toBe('Notice the count');
    expect(recipeNote('<p>no note</p>')).toBe('');
  });
});
