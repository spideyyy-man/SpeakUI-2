import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { ExploreResponseDTO } from '../shared/types';
import { PATHS } from '../src/lib/paths';
import { PREVIEW_SANDBOX, previewDocument } from '../src/lib/recipePreview';

const PHONE = { width: 390, height: 844 };
/** On a wide screen: the numbered steps are not shown on a phone. */
const toSave = (page: Page) =>
  page.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();

const recipes = readdirSync('src/recipes')
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.slice(0, -5));
/** Recipes whose look depends on scrolling or on the phone's own edges, kept as pictures for a person to check. */
const PICTURED = ['scrollytelling', 'stacking-cards', 'safe-area', 'swipe-actions'];

test.beforeAll(() => {
  mkdirSync('screenshots', { recursive: true });
});

/** Collects everything the page or a frame in it complains about. */
function complaints(page: Page): string[] {
  const found: string[] = [];
  page.on('pageerror', (err) => found.push(`error: ${err.message}`));
  // The sandbox keeps a recipe from taking the focus on load; pasted into a page of its own, it may.
  page.on('console', (msg) => msg.type() === 'error' && !msg.text().startsWith('Blocked autofocusing') && found.push(`console: ${msg.text()}`));
  return found;
}

const spill = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('Recipes', () => {
  for (const slug of recipes) {
    test(`Recipe ${slug} runs in its frame, narrow and wide`, async ({ page }) => {
      const code = readFileSync(`src/recipes/${slug}.html`, 'utf8');
      const problems = complaints(page);
      // A page with an address: Chrome itself crashes on a sandboxed srcdoc frame inside about:blank.
      await page.route('**/recipe-host', (route) =>
        route.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,"><body style="margin:0"></body>' })
      );
      for (const width of [340, 900]) {
        await page.setViewportSize({ width: width + 40, height: 760 });
        await page.goto('/recipe-host');
        await page.evaluate(
          ([sandbox, html, w]) => {
            const frame = document.createElement('iframe');
            frame.setAttribute('sandbox', sandbox);
            frame.style.cssText = `border:0;display:block;width:${w}px;height:700px`;
            frame.srcdoc = html;
            document.body.append(frame);
          },
          [PREVIEW_SANDBOX, previewDocument(code), width] as const
        );
        const frame = await (await page.waitForSelector('iframe')).contentFrame();
        await frame!.waitForURL('about:srcdoc');
        await frame!.waitForLoadState('load');
        await page.waitForTimeout(300); // timers and first animations get to run, and to fail
        const size = await frame!.evaluate(() => ({
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          tall: document.body.scrollHeight,
        }));
        expect(size.over, `sideways overflow at ${width}px`).toBeLessThanOrEqual(1);
        expect(size.tall, `nothing to see at ${width}px`).toBeGreaterThan(48);
        if (width === 340 && PICTURED.includes(slug)) {
          await page.locator('iframe').screenshot({ path: `screenshots/recipe-${slug}.png` });
          await page.mouse.move(170, 350);
          await page.mouse.wheel(0, 500);
          await page.waitForTimeout(500);
          await page.locator('iframe').screenshot({ path: `screenshots/recipe-${slug}-scrolled.png` });
        }
      }
      expect(problems).toEqual([]);
    });
  }
});

test.describe('The code under a lesson', () => {
  test('An edit shows in the preview, survives a reload, and can be undone', async ({ page }) => {
    const problems = complaints(page);
    await page.goto('/concept/accordion-disclosure?from=explore');
    await page.getByTestId('show-code').click();
    const editor = page.getByLabel(/^The code/);
    await expect(editor).toHaveValue(/<style>/);
    const original = await editor.inputValue();
    await expect(page.getByTestId('code-preview')).toHaveAttribute('sandbox', 'allow-scripts');

    await editor.fill('<h1>My own version</h1>');
    const preview = page.frameLocator('[data-testid="code-preview"]');
    await expect(preview.getByRole('heading', { name: 'My own version' })).toBeVisible();

    // Tab leaves the editor instead of typing into it
    await editor.press('Tab');
    await expect(editor).not.toBeFocused();
    await expect(editor).toHaveValue('<h1>My own version</h1>');

    await page.reload();
    await page.getByTestId('show-code').click();
    await expect(editor).toHaveValue('<h1>My own version</h1>');
    // It waits for a press, so a loop that never ends cannot freeze every visit
    await expect(page.getByTestId('code-preview')).toHaveCount(0);
    await page.getByTestId('run-kept-code').click();
    await expect(preview.getByRole('heading', { name: 'My own version' })).toBeVisible();

    await page.getByRole('button', { name: 'Reset code' }).click();
    await expect(editor).toHaveValue(original);
    await expect(preview.getByRole('heading', { name: 'My own version' })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('The code waits for the name, then opens under the lesson', async ({ page }) => {
    await page.goto('/concept/accordion-disclosure?from=explore');
    await expect(page.getByTestId('show-code')).toBeVisible();
    await expect(page.getByTestId('code-bench')).toHaveCount(0);
    await page.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();
    await expect(page.getByTestId('code-bench')).toBeVisible();
  });
});

test.describe('Practice', () => {
  test('A whole round by keyboard, one of them missed', async ({ page }) => {
    const problems = complaints(page);
    await page.goto('/practice');
    const line = page.getByTestId('practice-line');
    await expect(line).toBeVisible();

    // The first line always asks for a concept by its description, so its answer can be looked up
    const asked = (await line.locator('#practice-prompt').innerText()).replace(/^“|”$/g, '');
    let answer: string | undefined;
    for (let n = 1, pages = 1; n <= pages && !answer; n++) {
      const res = (await (await page.request.get(`/api/explore?pageSize=60&page=${n}`)).json()) as ExploreResponseDTO;
      pages = res.pagination.totalPages;
      answer = res.items.find((i) => i.plainIntent.trim() === asked.trim())?.title;
    }
    expect(answer, `no concept is described as: ${asked}`).toBeTruthy();

    const names = await page.getByTestId('practice-choice').allInnerTexts();
    expect(names).toHaveLength(4);
    expect(names).toContain(answer);
    await page.getByTestId('practice-choice').nth(names.findIndex((n) => n !== answer)).focus();
    await page.keyboard.press('Enter');
    await expect(line.getByRole('status')).toContainText(`This one is ${answer}`);

    const next = page.getByTestId('practice-next');
    for (let n = 2; n <= 6; n++) {
      await expect(next).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByText(`Line ${n} of 6`)).toBeVisible();
      await expect(line).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('practice-choice').first()).toBeFocused();
      await page.keyboard.press('Space');
      await expect(line.getByRole('status')).toContainText(/^(Yes, that’s|This one is) /);
    }
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');

    const script = page.getByTestId('practice-script');
    await expect(script).toBeFocused();
    await expect(script.getByText('Look again').first()).toBeVisible();
    await expect(page.locator('main')).not.toContainText(/streak|days in a row|don.t lose/i);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('speakui_practice') ?? '{}') as object);
    expect(Object.keys(saved)).toHaveLength(6);

    // Reading the lesson of a missed one does not lose the script
    await script.getByRole('link', { name: /^Open the lesson on/ }).first().click();
    await expect(page).toHaveURL(/\/concept\/.+from=practice/);
    await page.getByRole('link', { name: 'Back to practice' }).click();
    await expect(script.getByText('Look again').first()).toBeVisible();
    await page.getByRole('button', { name: 'Another round' }).click();
    await expect(page.getByText('Line 1 of 6')).toBeVisible();
    expect(problems).toEqual([]);
  });
});

test.describe('Paths', () => {
  test('A path opens at its first stop and moves on once that is learned', async ({ page }) => {
    const problems = complaints(page);
    const path = PATHS[0]!;
    await page.goto('/explore');
    await page.getByRole('link', { name: /follow a path/ }).click();
    await expect(page.getByTestId('path-list').getByRole('listitem')).toHaveCount(PATHS.length);
    await page.getByTestId(`path-${path.id}`).click();
    await expect(page).toHaveTitle(`${path.title} · SpeakUI`);
    await expect(page.getByTestId('path-stops').getByRole('listitem')).toHaveCount(path.stops.length);
    await expect(page.getByTestId('path-progress')).toHaveText(`0 of ${path.stops.length} in your vocabulary`);

    await page.getByTestId('path-next').click();
    await expect(page).toHaveURL(new RegExp(`/concept/${path.stops[0]!.slug}\\?from=path`));
    await page.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();
    await page.getByTestId('btn-learned-it').click();
    await expect(page.getByTestId('inventory-provenance-banner')).toBeVisible();
    await page.getByRole('link', { name: 'Back to the path' }).click();
    await expect(page.getByTestId('path-progress')).toHaveText(`1 of ${path.stops.length} in your vocabulary`);
    await expect(page.getByTestId('path-next')).toHaveAttribute('href', new RegExp(path.stops[1]!.slug));
    expect(problems).toEqual([]);
  });

  test('An unknown path points back to the real ones', async ({ page }) => {
    await page.goto('/paths/nowhere');
    await page.getByRole('link', { name: 'See every path' }).click();
    await expect(page.getByTestId('path-list')).toBeVisible();
  });
});

test.describe('Keeping your place', () => {
  test('A list comes back with its search, and page 2 is a place of its own', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/explore');
    await page.getByTestId('explore-search-input').fill('menu');
    await expect(page.getByTestId('explore-match-count')).toContainText(/\d+ match/);
    await page.getByTestId('explore-results').locator('a[href^="/concept/"]').first().click();
    await expect(page).toHaveURL(/\/concept\//);
    await page.getByRole('link', { name: 'Back to Explore' }).click();
    await expect(page).toHaveURL(/\/explore\?.*q=menu/);
    await expect(page.getByTestId('explore-search-input')).toHaveValue('menu');

    await page.goto('/explore');
    await page.getByRole('button', { name: 'Next exhibition page' }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId('explore-results')).toBeInViewport();
    await page.goBack();
    await expect(page).not.toHaveURL(/page=2/);
    await expect(page).toHaveURL(/\/explore/);
  });

  test('The header’s search goes to a box that is ready to type in', async ({ page }) => {
    await page.goto('/calendar');
    await page.getByRole('link', { name: 'Search the library' }).click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(page.getByTestId('explore-search-input')).toBeFocused();

    // A search keeps the space between two words, and the keyboard gets there too
    await page.getByTestId('explore-search-input').pressSequentially('menu ', { delay: 20 });
    await expect(page).toHaveURL(/q=menu$/);
    await expect(page.getByTestId('explore-search-input')).toHaveValue('menu ');
    await page.goto('/calendar');
    await expect(page.getByRole('link', { name: 'Search the library' })).toBeVisible();
    await page.keyboard.press('Control+k');
    await expect(page.getByTestId('explore-search-input')).toBeFocused();
  });

  test('A lesson can be looked up without taking it, and says what it is mistaken for', async ({ page }) => {
    const problems = complaints(page);
    await page.goto('/concept/modal-dialog');
    await expect(page).toHaveTitle(/^Modal/);
    await page.getByTestId('show-reference').click();
    const entry = page.getByTestId('lesson-reference');
    await expect(entry.getByRole('heading', { name: 'When to use it' })).toBeVisible();
    await expect(entry.getByRole('heading', { name: 'Easily confused with' })).toBeVisible();
    await entry.locator('dl').first().getByRole('link').first().click();
    await expect(page).not.toHaveURL(/modal-dialog/);
    await expect(page.getByTestId('show-reference')).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('A lost connection is not a missing lesson', async ({ page }) => {
    await page.goto('/paths');
    await expect(page.getByTestId('path-list')).toBeVisible();
    await page.route('**/api/concepts/accordion-disclosure*', (route) => route.abort());
    await page.goto('/concept/accordion-disclosure');
    await expect(page.getByRole('heading', { name: 'This lesson didn’t arrive' })).toBeVisible();
    await expect(page).not.toHaveTitle(/Not found/);
    await page.unroute('**/api/concepts/accordion-disclosure*');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByTestId('learning-journey')).toBeVisible();

    await page.goto('/concept/no-such-lesson');
    await expect(page.getByRole('heading', { name: 'Concept unavailable' })).toBeVisible();
  });

  test('The phone’s Back closes full screen and stays in the lesson', async ({ page }) => {
    await page.goto('/concept/accordion-disclosure?from=explore');
    await toSave(page);
    await page.setViewportSize(PHONE);
    await page.getByTestId('lesson-free-play').click();
    await expect(page.getByTestId('focus-lab')).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId('focus-lab')).toHaveCount(0);
    await expect(page).toHaveURL(/\/concept\/accordion-disclosure\?from=explore$/);
    // Still on the step it was opened from, after a reload too
    await page.reload();
    await expect(page.getByTestId('btn-learned-it')).toBeVisible();
  });

  test('A saved word is confirmed where a phone can see it, and the day it opens too', async ({ page }) => {
    await page.goto('/discover');
    const lesson = page.getByTestId('learning-journey');
    await expect(page.getByTestId('discovery-concept-title').or(lesson)).toBeVisible();
    if (await lesson.count()) await toSave(page);
    await page.setViewportSize(PHONE);
    await page.getByTestId('btn-learned-it').click();
    const note = page.getByTestId('discovery-saved');
    await expect(note).toBeInViewport();
    await expect(note.getByRole('link', { name: 'Change this answer' })).toHaveAttribute('href', /^\/inventory\//);
    await note.getByRole('button', { name: 'Close this message' }).click();
    await expect(note).toHaveCount(0);

    await page.goto('/calendar');
    const day = page.locator('button[data-testid^="calendar-day-"][aria-label$=", 1 word"]');
    await day.scrollIntoViewIfNeeded();
    await day.click();
    await expect(page.getByTestId('calendar-day-detail').getByRole('heading')).toBeInViewport();
  });

  test('The next stop of a path is offered without telling its name', async ({ page }) => {
    const path = PATHS[0]!;
    await page.goto(`/concept/${path.stops[0]!.slug}?from=path&path=${path.id}`);
    await toSave(page);
    await expect(page.getByTestId('lesson-next-stop')).toHaveCount(0);
    await page.getByTestId('btn-learned-it').click();
    await expect(page.getByTestId('lesson-next-stop')).toHaveText(`Next stop on this path, 2 of ${path.stops.length}`);
    await page.getByTestId('lesson-next-stop').click();
    await expect(page).toHaveURL(new RegExp(`/concept/${path.stops[1]!.slug}\\?from=path`));
    await expect(page.getByTestId('learning-journey')).toBeVisible();
  });

  test('Insights says when it cannot load, and tries again', async ({ page }) => {
    // Without an account the numbers are worked out here, from the library's own list
    await page.route('**/api/concepts?*', (route) => route.abort());
    await page.route('**/api/domains', (route) => route.abort());
    await page.goto('/insights');
    await expect(page.getByRole('heading', { name: 'Your insights didn’t arrive.' })).toBeVisible();
    await page.unroute('**/api/concepts?*');
    await page.unroute('**/api/domains');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { name: 'Learning Insights' })).toBeVisible();
  });

  test('Not knowing is an answer in practice', async ({ page }) => {
    await page.goto('/practice');
    await page.getByTestId('practice-dont-know').click();
    await expect(page.getByTestId('practice-line').getByRole('status')).toContainText('This one is');
    await expect(page.getByTestId('practice-dont-know')).toHaveCount(0);
    await expect(page.getByTestId('practice-next')).toBeFocused();
  });

  test('An export brings the words back after clearing the browser', async ({ page }) => {
    await page.goto('/concept/accordion-disclosure?from=explore');
    await toSave(page);
    await page.getByTestId('btn-learned-it').click();
    await expect(page.getByTestId('inventory-provenance-banner')).toBeVisible();
    const file = await page.evaluate(() => localStorage.getItem('speakui_guest_v1')!);
    const word = (JSON.parse(file) as { progress: Record<string, { status: string; first: string; last: string; version: number }> })
      .progress['accordion-disclosure']!;
    await page.evaluate(() => localStorage.clear());

    await page.goto('/settings');
    const pick = (text: string) =>
      page.getByTestId('restore-file').setInputFiles({ name: 'speakui.json', mimeType: 'application/json', buffer: Buffer.from(text) });
    await pick('not an export');
    await expect(page.getByText('That file is not a SpeakUI export.')).toBeVisible();
    await pick(
      JSON.stringify({
        platform: 'Speak UI',
        profile: null,
        inventory: [
          {
            slug: 'accordion-disclosure',
            status: word.status,
            first_acknowledged_at: word.first,
            last_acknowledged_at: word.last,
            content_version: word.version,
          },
        ],
        activityHistory: [],
      })
    );
    await page.getByTestId('restore-confirm').click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('speakui_guest_v1') ?? '')).toContain('accordion-disclosure');
  });
});

test.describe('Around the new pages', () => {
  test('The phone bar keeps the rest under More', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/practice');
    const bar = page.getByRole('navigation', { name: 'Mobile navigation' });
    const more = bar.getByRole('button', { name: 'More' });
    await more.click();
    await expect(bar.getByRole('link', { name: 'Calendar' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(bar.getByRole('link', { name: 'Calendar' })).toBeHidden();
    await expect(more).toBeFocused();
    await more.click();
    await bar.getByRole('link', { name: 'Paths' }).click();
    await expect(page.getByTestId('path-list')).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Calendar' })).toBeHidden();
  });

  test('With the server out of reach, the app says so and recovers', async ({ page }) => {
    await page.route('**/api/auth/me', (route) => route.abort());
    await page.goto('/inventory');
    await expect(page.getByRole('heading', { name: 'SpeakUI can’t be reached.' })).toBeVisible();
    await page.unroute('**/api/auth/me');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { name: 'Your Design Memory' })).toBeVisible();
  });

  const views: Array<[string, string, (page: Page) => Promise<unknown>]> = [
    ['practice', '/practice', (page) => expect(page.getByTestId('practice-line')).toBeVisible()],
    [
      'practice-answered',
      '/practice',
      async (page) => {
        await page.getByTestId('practice-choice').first().click();
        await expect(page.getByTestId('practice-next')).toBeVisible();
      },
    ],
    [
      'practice-script',
      '/practice',
      async (page) => {
        for (let n = 1; n <= 6; n++) {
          await page.getByTestId('practice-choice').first().click();
          await page.getByTestId('practice-next').click();
        }
        await expect(page.getByTestId('practice-script')).toBeVisible();
      },
    ],
    ['paths', '/paths', (page) => expect(page.getByTestId('path-list')).toBeVisible()],
    ['path', `/paths/${PATHS[0]!.id}`, (page) => expect(page.getByTestId('path-stops')).toBeVisible()],
    [
      'code',
      '/concept/accordion-disclosure',
      async (page) => {
        await page.getByTestId('show-code').click();
        await page.getByTestId('code-preview').scrollIntoViewIfNeeded();
      },
    ],
  ];
  for (const [name, url, ready] of views) {
    test(`Pictures of ${name}`, async ({ page }) => {
      test.setTimeout(120000);
      for (const [size, width, height] of [['desktop', 1440, 900], ['phone', 390, 844]] as const) {
        await page.setViewportSize({ width, height });
        await page.goto(url);
        await ready(page);
        await page.waitForTimeout(1600); // the words and the specimen have settled
        expect(await spill(page), `sideways overflow at ${width}px`).toBeLessThanOrEqual(0);
        await page.screenshot({ path: `screenshots/${name}-${size}.png` });
      }
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await page.waitForTimeout(600);
      await page.screenshot({ path: `screenshots/${name}-phone-dark.png` });
      await page.setViewportSize({ width: 360, height: 740 });
      expect(await spill(page), 'sideways overflow at 360px').toBeLessThanOrEqual(0);
    });
  }
});

test('the focus stays with the reader when the button they pressed goes away', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto('/concept/interactive-button');
  const lesson = page.getByTestId('learning-journey');
  await lesson.getByRole('button', { name: 'Show me' }).press('Enter');
  await expect(lesson.getByRole('status')).toContainText('Publish is the only button');
  await expect(lesson.getByRole('status')).toBeFocused();
  await expect(lesson.getByTestId('lesson-next')).toBeInViewport();
  await lesson.getByTestId('lesson-next').press('Enter');
  await expect(lesson.getByRole('heading', { level: 1 })).toBeFocused();

  // The first page has no previous one, so the button is disabled as soon as it is pressed.
  await page.goto('/explore?page=2');
  await page.getByRole('button', { name: 'Previous exhibition page' }).press('Enter');
  await expect(page.getByTestId('explore-results')).toBeFocused();

  await page.getByTestId(/^explore-card-/).first().press('Enter');
  await expect(page).toHaveURL(/\/concept\//);
  await expect(page.locator('#main-content')).toBeFocused();
});
