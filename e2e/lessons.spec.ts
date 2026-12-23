import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { WORK, addedSlugs, conceptFile, lessonSources, loadLesson, readConcept, secretWords } from '../scripts/lesson-files';

/**
 * Walks every lesson added with `npm run lesson` the way a learner would, reading what to expect from the lesson itself.
 * LESSON=<slug>[,<slug>] walks just those, drafts and older lessons included, and saves pictures to .lessons/<slug>/:
 * how each task starts, how it ends, and the Name step.
 */
const only = process.env.LESSON?.split(',');
const slugs = only ?? addedSlugs().filter((slug) => readConcept(slug).isPublished);

// Drafts are not seeded, so put them into this run's in-memory database the way the admin studio would.
test.beforeAll(async ({ playwright, baseURL }) => {
  const drafts = slugs.filter((slug) => existsSync(conceptFile(slug)) && !readConcept(slug).isPublished);
  if (drafts.length === 0) return;
  const admin = await playwright.request.newContext({ baseURL });
  const login = await admin.post('/api/auth/login', { data: { email: 'admin@speakui.local', password: 'SpeakUI-Admin-2026!' } });
  expect(login.ok()).toBe(true);
  for (const slug of drafts) {
    const res = await admin.post('/api/admin/concepts', { data: { ...readConcept(slug), isPublished: true } });
    expect(res.status(), await res.text()).toBe(201);
  }
  await admin.dispose();
});

async function signUp(page: Page) {
  await page.goto('/');
  const email = `walk.${Date.now()}.${Math.round(Math.random() * 1e6)}@example.com`;
  const reg = await page.request.post('/api/auth/register', { data: { email, password: 'DesignCraft2026!', displayName: 'Walker' } });
  expect(reg.ok()).toBe(true);
  await page.request.post('/api/auth/onboarding', {
    data: { displayName: 'Walker', experienceLevel: 'developer', interests: ['ui-components'] },
  });
}

const appears = (el: Locator, timeout: number) =>
  el.waitFor({ timeout }).then(
    () => true,
    () => false
  );

/** Presses each button, and whatever new buttons that brings up, until the task passes. */
async function pressUntilDone(stage: Locator, next: Locator, known: string[] = []): Promise<boolean> {
  const names = () =>
    stage.getByRole('button').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''));
  const before = await names();
  for (const name of before.filter((n) => n && !known.includes(n))) {
    // A button can be busy or gone by now; that just means trying the next one.
    await stage.getByRole('button', { name, exact: true }).first().click({ timeout: 1500 }).catch(() => {});
    if (await appears(next, 900)) return true;
    if ((await names()).some((n) => !before.includes(n)) && (await pressUntilDone(stage, next, before))) return true;
  }
  return false;
}

/**
 * Tries the stage's sliders, then its buttons, as a curious learner would, until the task passes.
 * shortcut: it can't find an answer that needs an exact combination of controls; give such a task its own test.
 */
async function solveByHand(stage: Locator, next: Locator): Promise<boolean> {
  const sliders = stage.getByRole('slider');
  for (let i = 0; i < (await sliders.count()); i++) {
    const { min, max, step } = await sliders.nth(i).evaluate((el: HTMLInputElement) => ({ min: +el.min, max: +el.max, step: +el.step || 1 }));
    for (let n = 0; n <= 12; n++) {
      const value = min + Math.round(((max - min) * n) / 12 / step) * step;
      await sliders.nth(i).fill(String(+value.toFixed(4)));
      if (await appears(next, 150)) return true;
    }
  }
  return (await pressUntilDone(stage, next)) || appears(next, 3000);
}

/** Everything a visitor can read or hear on the page, without the role names the snapshot adds ("slider", "dialog"). */
const onPage = async (page: Page) =>
  `${await page.locator('body').innerText()}\n${(await page.locator('body').ariaSnapshot()).replace(/^\s*- \/?[a-z]+/gm, '')}`;

/** Controls cut off by the stage's edge, unless they sit in something that is meant to clip or scroll. */
const cutOff = (stage: Locator) =>
  stage.evaluate((root) => {
    const edge = root.getBoundingClientRect();
    return [...root.querySelectorAll<HTMLElement>('button, input')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || (r.left >= edge.left - 1 && r.right <= edge.right + 1)) return false;
        for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return false;
        return true;
      })
      .map((el) => el.getAttribute('aria-label') ?? el.textContent ?? el.tagName);
  });

async function savePictures(page: Page, shots: Buffer[], columns: number, width: number, file: string) {
  mkdirSync(path.dirname(file), { recursive: true });
  const sheet = await page.context().newPage();
  const imgs = shots.map((b) => `<img src="data:image/png;base64,${b.toString('base64')}" style="width:${width}px;display:block">`).join('');
  await sheet.setContent(
    `<body style="margin:0;background:#666"><div style="display:grid;grid-template-columns:repeat(${columns},${width}px);gap:6px;padding:6px;width:max-content;align-items:start">${imgs}</div>`
  );
  await sheet.locator('div').screenshot({ path: file });
  await sheet.close();
}

async function walk(page: Page, slug: string, how: 'by hand' | 'show me'): Promise<Buffer[]> {
  const lesson = await loadLesson(slug);
  const secret = secretWords(lesson);
  const problems: string[] = [];
  page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
  // The code preview's sandbox keeps a recipe from taking the focus on load.
  page.on('console', (msg) => msg.type() === 'error' && !msg.text().startsWith('Blocked autofocusing') && problems.push(`console error: ${msg.text()}`));

  await signUp(page);
  await page.goto(`/concept/${slug}?from=explore`);
  const journey = page.getByTestId('learning-journey');
  const stage = journey.getByTestId('lesson-stage');
  const next = journey.getByTestId('lesson-next');
  const reply = journey.getByRole('status');
  const shots: Buffer[] = [];
  let named = false;
  const shoot = async () => {
    if (!only) return;
    await page.waitForTimeout(900); // let the demo settle for its picture
    // The app’s fixed bars would cover parts of a lesson taller than the screen.
    shots.push(await journey.screenshot({ style: 'header, .fixed { visibility: hidden !important }' }));
  };

  for (const beat of lesson.beats) {
    const step = `step "${beat.id}"`;
    named ||= beat.kind === 'name';
    const keepsSecret = async () => {
      const leak = named ? null : secret.exec(await onPage(page));
      if (leak) problems.push(`${step}: shows the name too early: "${leak[0]}"`);
    };

    if (beat.kind === 'task') {
      await expect(journey.getByRole('heading', { level: 1 })).toHaveText(beat.say);
      await keepsSecret();
      await expect(next, `${step} must not pass by itself`).toHaveCount(0);
      await shoot();
      if (how === 'by hand' && (await solveByHand(stage, next))) {
        const said = (await reply.textContent()) ?? '';
        if (!Object.values(beat.replies).some((r) => said.includes(r))) problems.push(`${step}: unexpected reply "${said}"`);
      } else {
        if (how === 'by hand' && !readsInOwnTest(slug)) {
          problems.push(`${step}: no button or slider finishes it. If it needs dragging or a pointer, test it in e2e/experiences.spec.ts`);
        }
        await journey.getByRole('button', { name: 'Show me' }).click();
        await expect(reply).toContainText(beat.replies.shown!);
      }
    } else if (beat.kind === 'choice') {
      await expect(journey.getByRole('heading', { level: 1 })).toHaveText(beat.say);
      await expect(next).toHaveCount(0);
      for (const option of beat.options) {
        await journey.getByRole('button', { name: option.label, exact: true }).click();
        await expect(reply).toHaveText(option.reply);
      }
    } else if (beat.kind === 'name') {
      await expect(journey.getByRole('heading', { level: 1 })).toHaveText(lesson.name.say);
    } else if (beat.kind === 'save') {
      await expect(journey.getByTestId('btn-learned-it')).toBeVisible();
    }
    await keepsSecret();

    const spill = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (spill > 0) problems.push(`${step}: the page is ${spill}px wider than the screen`);
    const cut = await cutOff(stage);
    if (cut.length > 0) problems.push(`${step}: cut off at the stage's edge: ${cut.join(', ')}`);
    if (beat.kind === 'task' || beat.kind === 'name') await shoot();
    if (beat !== lesson.beats.at(-1)) await next.click();
  }
  expect(problems).toEqual([]);
  return shots;
}

const readsInOwnTest = (slug: string) => ownTests.includes(`/concept/${slug}?`);
let ownTests = '';
test.beforeAll(async () => {
  const { readFile } = await import('node:fs/promises');
  ownTests = await readFile(path.join(WORK, '..', 'e2e', 'experiences.spec.ts'), 'utf8');
});

for (const slug of slugs) {
  test.describe(`Lesson ${slug}`, () => {
    test.describe.configure({ timeout: 180_000 });

    test('can be finished by hand on a desktop', async ({ page }) => {
      expect(lessonSources().has(slug), `no lesson file teaches ${slug}`).toBe(true);
      await page.setViewportSize({ width: 1440, height: 900 });
      const shots = await walk(page, slug, 'by hand');
      if (only) await savePictures(page, shots, 3, 560, path.join(WORK, slug, 'desktop.png'));
    });

    test.describe('with reduced motion', () => {
      test.use({ viewport: { width: 390, height: 844 }, contextOptions: { reducedMotion: 'reduce' } });

      test('explains itself through "Show me" on a phone', async ({ page }) => {
        const shots = await walk(page, slug, 'show me');
        if (only) await savePictures(page, shots, 5, 300, path.join(WORK, slug, 'phone.png'));
      });
    });
  });
}
