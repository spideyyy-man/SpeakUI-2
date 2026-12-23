import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

// Registers and onboards a fresh user through the API using the page's cookie jar.
async function signUp(page: Page, name: string) {
  await page.goto('/');
  const email = `${name.toLowerCase()}.${Date.now()}@example.com`;
  const reg = await page.request.post('/api/auth/register', {
    data: { email, password: 'DesignCraft2026!', displayName: name },
  });
  expect(reg.ok()).toBe(true);
  await page.request.post('/api/auth/onboarding', {
    data: { displayName: name, experienceLevel: 'developer', interests: ['ui-components'] },
  });
}

const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function currentDiscovery(page: Page) {
  const res = await page.request.get('/api/discovery/current?timezone=UTC');
  return (await res.json()) as {
    concept: { id: string; title: string; slug: string };
    progressSummary: { learnedCount: number; alreadyKnownCount: number };
  };
}

async function acknowledgeCurrent(page: Page, action: 'learned' | 'already_known') {
  const { concept } = await currentDiscovery(page);
  await page.request.post('/api/discovery/acknowledge', {
    data: { conceptId: concept.id, action, timezone: 'UTC' },
  });
  return concept;
}

// Concepts taught by a hand-built lesson; Discover shows the previous view for every other concept.
/**
 * Every seeded concept has a lesson, so the previous view now only shows for concepts added later without one.
 * To test it, rename the slug the page receives so no lesson matches; ids, and so progress, are untouched.
 */
async function showFallbackView(page: Page) {
  const rename = async (route: Route) => {
    const res = await route.fetch();
    const body = await res.json();
    for (const c of [body?.concept, body?.nextDiscovery?.concept]) if (c?.slug) c.slug = `${c.slug}--no-lesson`;
    await route.fulfill({ response: res, json: body });
  };
  await page.route('**/api/discovery/**', rename);
  await page.route('**/api/concepts/*', rename);
}

const stepRail = (lesson: Locator) => lesson.getByRole('navigation', { name: 'Lesson steps' });

test.describe('Redesigned page experiences', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test('Explore searches in plain language, combines filters, and opens concepts without touching progress', async ({ page }) => {
    await signUp(page, 'Explorer');
    const before = await currentDiscovery(page);

    await page.goto('/explore');
    await expect(page.getByRole('heading', { name: /Exhibition/i })).toBeVisible();

    // Beginner phrasing finds the dropdown first
    await page.getByTestId('explore-search-input').fill('The menu that opens below a button');
    await expect(page).toHaveURL(/q=The\+menu/);
    await expect(page.locator('[data-testid^="explore-card-"]').first()).toHaveAttribute(
      'data-testid',
      'explore-card-dropdown-menu'
    );

    // Category + difficulty + status filters stack, and the URL keeps them
    await page.getByRole('button', { name: 'Clear search query' }).click();
    await page.getByTestId('explore-wing-ui-components').click();
    await page.getByTestId('explore-filter-difficulty').selectOption('foundational');
    await page.getByTestId('explore-filter-status-unacknowledged').click();
    await expect(page).toHaveURL(/domain=ui-components/);
    await expect(page).toHaveURL(/difficulty=foundational/);
    await expect(page).toHaveURL(/status=unacknowledged/);
    await expect(page.getByTestId('explore-status-learned')).toHaveCount(0);
    await expect(page.locator('[data-testid^="explore-card-"]').first()).toBeVisible();

    // Opening a concept from Explore is read-only
    await page.locator('[data-testid^="explore-card-"]').first().click();
    await expect(page).toHaveURL(/\/concept\/[a-z0-9-]+\?from=explore/);
    // A concept with a lesson opens it; the rest open the bench
    await expect(page.getByTestId('concept-playground').or(page.getByTestId('learning-journey'))).toBeVisible();
    await expect(page.getByRole('link', { name: /Back to Exhibition/i })).toBeVisible();

    const after = await currentDiscovery(page);
    expect(after.concept.id).toBe(before.concept.id);
    const inventory = await (await page.request.get('/api/inventory')).json();
    expect(inventory.summary.totalConcepts).toBe(0);

    // Back keeps the filtered exhibition
    await page.goBack();
    await expect(page).toHaveURL(/status=unacknowledged/);
  });

  test('Inventory lexicon opens a specimen drawer and records an explicit status correction', async ({ page }) => {
    await signUp(page, 'Collector');
    const learned = await acknowledgeCurrent(page, 'learned');
    const known = await acknowledgeCurrent(page, 'already_known');

    await page.goto('/inventory');
    await expect(page.getByRole('heading', { name: 'Your Design Memory' })).toBeVisible();
    await expect(page.getByText('1 learned here')).toBeVisible();
    await expect(page.getByText('1 you already knew')).toBeVisible();

    const row = page.getByRole('button', { name: new RegExp(escapeRe(learned.title)) });
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    const drawer = page.getByRole('region', { name: `${learned.title} specimen` });
    await expect(drawer.getByRole('button', { name: 'Mark as Learned' })).toHaveAttribute('aria-pressed', 'true');

    await drawer.getByRole('button', { name: 'Mark as Already knew' }).click();
    await expect(drawer.getByText('Recorded as Already knew.')).toBeVisible();
    await expect(page.getByText('2 you already knew')).toBeVisible();

    // Filter by origin keeps both in "Already knew"
    await page.getByRole('button', { name: 'Already knew', exact: true }).click();
    await expect(page).toHaveURL(/status=already_known/);
    await expect(page.getByText(known.title).first()).toBeVisible();

    // Reopen from the drawer lands in the shared lab
    await page.getByRole('button', { name: new RegExp(escapeRe(known.title)) }).click();
    await page.getByRole('region', { name: `${known.title} specimen` }).getByRole('link', { name: 'Reopen in the lab' }).click();
    await expect(page).toHaveURL(new RegExp(`/inventory/${known.slug}`));
    await expect(page.getByTestId('concept-playground').or(page.getByTestId('learning-journey'))).toBeVisible();
  });

  test('Lab walkthrough steps forward and back, dismisses, and restarts', async ({ page }) => {
    // The walkthrough lives on the bench, which only concepts without a lesson show
    await showFallbackView(page);
    await page.goto('/concept/blend-modes-duotone');
    await page.getByTestId('lab-walkthrough-toggle').click();
    const deck = page.getByTestId('lab-walkthrough-deck');
    await expect(deck).toContainText('Step 1 of');
    await page.getByTestId('walkthrough-next-btn').click();
    await expect(deck).toContainText('Step 2 of');
    await deck.getByRole('button', { name: /Previous/ }).click();
    await expect(deck).toContainText('Step 1 of');
    await page.getByRole('button', { name: 'Dismiss guided walkthrough' }).click();
    await expect(deck).toHaveCount(0);
    await page.getByTestId('lab-walkthrough-toggle').click();
    await expect(page.getByTestId('lab-walkthrough-deck')).toContainText('Step 1 of');
    await expect(page.getByTestId('lab-ai-prompt-studio')).toBeVisible();
  });

  test('Calendar shows several concepts on one day and navigates months', async ({ page }) => {
    await signUp(page, 'Chronicler');
    const a = await acknowledgeCurrent(page, 'learned');
    const b = await acknowledgeCurrent(page, 'already_known');
    const c = await acknowledgeCurrent(page, 'learned');

    await page.goto('/calendar');
    const detail = page.getByTestId('calendar-day-detail');
    await expect(detail).toContainText('3 recorded');
    for (const concept of [a, b, c]) await expect(detail).toContainText(concept.title);

    // Month navigation swaps the visible grid to the neighbouring month and back
    const firstDay = () => page.locator('button[data-testid^="calendar-day-"]').first().getAttribute('data-testid');
    const startMonth = (await firstDay())!.slice('calendar-day-'.length, 'calendar-day-'.length + 7);
    await page.getByRole('button', { name: 'Previous month' }).click();
    await expect.poll(async () => (await firstDay())?.includes(startMonth)).toBe(false);
    await page.getByRole('button', { name: 'Next month' }).click();
    await expect.poll(async () => (await firstDay())?.includes(startMonth)).toBe(true);
  });

  test('Insights counts up to the real values and shows them at once under reduced motion', async ({ page }) => {
    await signUp(page, 'Analyst');
    await acknowledgeCurrent(page, 'learned');
    await acknowledgeCurrent(page, 'learned');
    await acknowledgeCurrent(page, 'already_known');
    const stats = await (await page.request.get('/api/statistics')).json();

    await page.goto('/insights');
    const learnedTile = page.getByText('02 / Newly Learned').locator('..');
    await expect(learnedTile).toContainText(String(stats.totalLearned));
    await expect(page.getByText(/Derived directly from your actual discoveries/).first()).toBeAttached();

    // Under reduced motion the real value must be there on first paint, with no count-up.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const reducedTile = page.getByText('02 / Newly Learned').locator('..');
    await expect(reducedTile).toBeVisible();
    expect(await reducedTile.textContent()).toContain(String(stats.totalLearned));
  });

  test('Each destination is its own world, and the world follows the route', async ({ page }) => {
    await signUp(page, 'Traveller');
    const worlds: Array<[string, string | null]> = [
      ['/discover', 'discover'],
      ['/explore', 'explore'],
      ['/inventory', 'inventory'],
      ['/calendar', 'calendar'],
      ['/concept/dropdown-menu', 'lab'],
      ['/insights', null],
    ];
    for (const [path, world] of worlds) {
      await page.goto(path);
      const shell = page.locator('#main-content').locator('..');
      if (world) await expect(shell).toHaveAttribute('data-world', world);
      else await expect(shell).not.toHaveAttribute('data-world', /.+/);
    }
    // The night gallery stays dark even for a light-theme user, while its plates render in true colours
    await page.goto('/explore');
    const wall = await page.locator('#main-content').evaluate((el) => getComputedStyle(el.parentElement!).backgroundColor);
    expect(wall).toBe('rgb(16, 16, 16)');
  });

  test('Discover translates the plain description into the term and never fakes completion on a failed load', async ({ page }) => {
    await signUp(page, 'Translator');
    await showFallbackView(page);
    const { concept, progressSummary } = await currentDiscovery(page);
    const known = progressSummary.learnedCount + progressSummary.alreadyKnownCount;
    const { concept: detail } = (await (await page.request.get(`/api/concepts/${concept.slug}`)).json()) as {
      concept: { plainIntent: string };
    };

    await page.goto('/discover');
    await expect(page.getByTestId('discovery-concept-title')).toHaveText(concept.title);
    await expect(page.getByText(`“${detail.plainIntent}”`).first()).toBeVisible();
    await expect(page.getByRole('img', { name: new RegExp(`^${known} of \\d+ concepts in your vocabulary`) })).toBeVisible();

    await page.getByTestId('btn-learned-it').click();
    await expect(page.getByText(/is now in your vocabulary, learned here/)).toBeVisible();
    expect((await currentDiscovery(page)).progressSummary.learnedCount).toBe(1);

    // A failed load must say so and offer a retry, not claim every concept is collected
    await page.route('**/api/discovery/current**', (route) => route.abort());
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Today’s word didn’t arrive.' })).toBeVisible();
    await expect(page.getByText(/You speak all/)).toHaveCount(0);
    await page.unroute('**/api/discovery/current**');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByTestId('discovery-concept-title').or(page.getByTestId('learning-journey'))).toBeVisible();
  });

  test('Today’s element opens full screen on the shown variation, closes with Escape or Back, and can be answered there', async ({ page }) => {
    await signUp(page, 'Player');
    await showFallbackView(page);
    const { concept } = await currentDiscovery(page);
    await page.goto('/discover');
    await expect(page.getByTestId('discovery-concept-title')).toHaveText(concept.title);

    const variationTabs = (root: Page | Locator) =>
      root.getByRole('tablist', { name: `${concept.title} variations` }).getByRole('tab');
    await variationTabs(page).last().click();
    const shownVariation = (await variationTabs(page).last().textContent())?.trim() ?? '';

    await page.getByTestId('specimen-expand').click();
    const dialog = page.getByTestId('focus-lab');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(concept.title);
    await expect(page).toHaveURL(new RegExp(`play=${concept.slug}`));
    await expect(dialog.getByRole('button', { name: 'Close full screen' })).toBeFocused();
    await expect(variationTabs(dialog).and(page.locator('[aria-selected="true"]'))).toHaveText(shownVariation);
    // Full screen shows every control, with no "show more" step
    await expect(dialog.getByRole('button', { name: /more controls/ })).toHaveCount(0);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page).not.toHaveURL(/play=/);

    await page.getByTestId('specimen-expand').click();
    await expect(dialog).toBeVisible();
    await page.goBack();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/\/discover$/);

    await page.getByTestId('specimen-expand').click();
    await dialog.getByTestId('focus-btn-learned-it').click();
    await expect(dialog).toHaveCount(0);
    // The next word is a weighted random pick and may be taught by a lesson, so check that today's word moved on either way
    await expect.poll(async () => (await currentDiscovery(page)).concept.id).not.toBe(concept.id);
    await expect(page.getByTestId('discovery-concept-title').or(page.getByTestId('learning-journey'))).toBeVisible();
    await expect(page.getByTestId('discovery-concept-title').filter({ hasText: concept.title })).toHaveCount(0);
    await expect(page).not.toHaveURL(/play=/);

    // Phone: the way in is on the first screen, and the specimen stays in view with the controls open
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.getByTestId('btn-play-full-screen')).toBeInViewport();
    await page.getByTestId('btn-play-full-screen').click();
    const phoneDialog = page.getByTestId('focus-lab');
    await expect(phoneDialog.getByTestId('focus-btn-learned-it')).toBeInViewport();
    await phoneDialog.getByRole('button', { name: /Tweak it/ }).click();
    await expect(phoneDialog.getByRole('button', { name: 'Hide controls' })).toHaveAttribute('aria-expanded', 'true');
    const stage = await phoneDialog.locator('[data-specimen-stage]').boundingBox();
    expect(stage?.height ?? 0).toBeGreaterThan(200);
    const overflow = await phoneDialog.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('Button lesson: notice, guess, compare, re-weight, then the name and a prompt; nothing is filed until asked', async ({ page }) => {
    await signUp(page, 'Beginner');
    const before = await currentDiscovery(page);
    await page.goto('/concept/interactive-button?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    // Curiosity before vocabulary: the term is not on screen until its Name step
    await expect(lesson.getByRole('heading', { level: 1 })).toContainText('Ever noticed');
    await expect(page.getByText(/hierarchy/i)).toHaveCount(0);

    await lesson.getByRole('button', { name: 'Publish' }).click();
    await expect(reply).toContainText('Most people pick Publish');
    await next.click();
    await expect(lesson.getByRole('heading', { level: 1 })).toBeFocused();

    await lesson.getByRole('button', { name: 'It’s filled in solid' }).click();
    await expect(reply).toContainText('Exactly');
    await next.click();

    await lesson.getByRole('button', { name: 'Everything solid' }).click();
    await expect(reply).toContainText('nothing leads');
    await next.click();

    // The challenge starts with two solid buttons; one tap makes Save draft an outline
    await expect(lesson.getByText('2 solid buttons: they’re competing.')).toBeVisible();
    await lesson.getByRole('button', { name: 'Save draft' }).click();
    await expect(lesson.getByText('One solid button: Publish leads.')).toBeVisible();
    await expect(reply).toContainText('secondary button');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called button hierarchy.');
    await expect(lesson.getByText('Filed in SpeakUI as')).toBeVisible();
    await next.click();
    await expect(lesson.getByText(/solid, high-contrast primary button/)).toBeVisible();
    await next.click();

    // Opening and finishing a lesson from Explore changes nothing until the learner answers
    expect((await currentDiscovery(page)).concept.id).toBe(before.concept.id);
    await lesson.getByTestId('btn-learned-it').click();
    await expect(page.getByTestId('inventory-provenance-banner')).toContainText('Learned');
    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s the whole idea.');
  });

  test('Sidebar lesson: find a section, collapse to a rail, reach Reports by icon, open the phone drawer', async ({ page }) => {
    await signUp(page, 'Navigator');
    await page.goto('/concept/sidebar-navigation?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await lesson.getByRole('button', { name: 'Calendar' }).click();
    await expect(lesson.getByText('That’s Calendar. Inbox is the one with the 3.')).toBeVisible();
    await lesson.getByRole('button', { name: /^Inbox/ }).click();
    await expect(reply).toContainText('Found it');
    await next.click();
    await next.click();

    // Collapsing gives the cut-off board more room
    const room = lesson.getByText(/of 4 columns/);
    await expect(room).toBeVisible();
    const cramped = await room.textContent();
    await lesson.getByTestId('sidebar-collapse').click();
    await expect(reply).toContainText('You collapsed the sidebar');
    await expect(room).not.toHaveText(cramped ?? '');
    await next.click();

    // On the rail, an icon's name appears on focus, and it still navigates
    const reports = lesson.getByRole('button', { name: 'Reports' });
    await reports.focus();
    const tip = lesson.getByRole('tooltip', { name: 'Reports' });
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await reports.click();
    await expect(reply).toContainText('keeps every destination');
    await next.click();

    await lesson.getByRole('button', { name: 'Open menu' }).click();
    await expect(lesson.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await expect(reply).toContainText('drawer');
    await next.click();
    await expect(lesson.getByRole('heading', { level: 1 })).toContainText('collapsed icon rail');
  });

  test('Stagger lesson: say what you saw, compare two timings, then tune the gap on a live staircase', async ({ page }) => {
    await signUp(page, 'Mover');
    await page.goto('/concept/staggered-animation?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await lesson.getByRole('button', { name: 'One after another' }).click();
    await expect(reply).toContainText('Right.');
    await next.click();

    await lesson.getByRole('button', { name: 'Play both' }).click();
    await expect(reply).toContainText('direction to follow');
    await next.click();
    await expect(lesson.getByRole('img', { name: /Each row starts 45 milliseconds/ })).toBeVisible();
    await next.click();

    // Starts as a flash; a 40 ms gap is smooth and finishes the five rows in 440 ms
    await expect(lesson.getByText('A flash: everything lands together.')).toBeVisible();
    await lesson.getByLabel(/Gap between rows/).fill('40');
    await expect(lesson.getByText('Smooth: a quick wave.')).toBeVisible();
    await expect(reply).toContainText('finishes in 440 ms');
    await next.click();
    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a staggered animation.');
  });

  test('Easing lesson: feel two menus, see the motion as a line, then pick the shape for a menu', async ({ page }) => {
    await signUp(page, 'Timer');
    await page.goto('/concept/easing-curves?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/easing|ease-out/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'The right one' }).click();
    await expect(reply).toContainText('slows down as it arrives');
    await next.click();

    await lesson.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(reply).toContainText('fast start, soft landing');
    await next.click();

    // A slow start earns a hint, not a pass; the fast start with a soft landing passes
    const shapes = lesson.getByRole('group', { name: 'Motion shapes' });
    await shapes.getByRole('button', { name: 'Slow start' }).click();
    await expect(lesson.getByText(/feels late/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await shapes.getByRole('button', { name: 'Fast start, soft landing' }).click();
    await expect(reply).toContainText('answers the instant you tap');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called an easing curve.');
    await expect(shapes.getByText('ease-out', { exact: true })).toBeVisible();
    await next.click();
    await expect(lesson.getByText(/cubic-bezier\(0\.23, 1, 0\.32, 1\)/)).toBeVisible();
  });

  test('Selection lesson: a switch acts at once, boxes take many, rounds take one, then fix the wrong controls', async ({ page }) => {
    await signUp(page, 'Chooser');
    await page.goto('/concept/toggle-checkbox-radio?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/checkbox|radio/i)).toHaveCount(0);
    await lesson.getByRole('switch', { name: 'Dark mode' }).click();
    await expect(lesson.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true');
    await expect(reply).toContainText('no Save button');
    await next.click();

    await lesson.getByRole('checkbox', { name: 'Cheese' }).check();
    await lesson.getByRole('checkbox', { name: 'Olives' }).check();
    await lesson.getByRole('button', { name: 'Add to order' }).click();
    await expect(reply).toContainText('You ticked several');
    await next.click();

    await lesson.getByRole('radio', { name: /Express/ }).check();
    await lesson.getByRole('radio', { name: /Standard/ }).check();
    await expect(lesson.getByRole('radio', { name: /Express/ })).not.toBeChecked();
    await expect(reply).toContainText('exactly one');
    await next.click();

    // Every row starts with the wrong control, and one tap moves each to the next shape
    await expect(lesson.getByText('0 of 3 fit.')).toBeVisible();
    await lesson.getByRole('button', { name: /Control for “Wi-Fi”/ }).click();
    await lesson.getByRole('button', { name: /Control for “Which languages/ }).click();
    await expect(lesson.getByText('2 of 3 fit.')).toBeVisible();
    await lesson.getByRole('button', { name: /Control for “Choose your plan”/ }).click();
    await expect(reply).toContainText('All three fit.');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are switches, checkboxes and radio buttons.');
  });

  test('Hierarchy lesson: hunt on a flat pass, find at a glance on an ordered one, squint, then choose what leads', async ({ page }) => {
    await signUp(page, 'Traveller');
    await page.goto('/concept/visual-hierarchy?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/hierarchy/i)).toHaveCount(0);
    // A wrong line earns a hint, not a pass; the right one reports how long the hunt took
    await lesson.getByRole('button', { name: 'Seat 23A' }).click();
    await expect(lesson.getByText(/Keep looking/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Boards 14:35' }).click();
    await expect(reply).toContainText(/That took you \d+\.\d seconds\./);
    await next.click();

    await lesson.getByRole('button', { name: 'Gate B12' }).click();
    await expect(reply).toContainText(/Found in \d+\.\d seconds/);
    await next.click();

    const squint = lesson.getByRole('button', { name: 'Squint', exact: true });
    await squint.click();
    await expect(squint).toHaveAttribute('aria-pressed', 'true');
    await expect(reply).toContainText('survives the squint');
    await next.click();

    await lesson.getByRole('button', { name: 'Seat 23A' }).click();
    await expect(lesson.getByText(/once you’re on board/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Boards 14:35' }).click();
    await expect(reply).toContainText('Now the time leads');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called visual hierarchy.');
    await expect(lesson.getByText('Read first', { exact: true })).toBeVisible();
  });

  test('Dropdown lesson on a phone: the ⋯ menu opens upward when the bottom bar is in the way', async ({ page }) => {
    await signUp(page, 'Thumb');
    // A short phone (iPhone SE): the button sits close above the bottom bar on arrival
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/concept/dropdown-menu?from=explore');
    const trigger = page.getByTestId('learning-journey').getByRole('button', { name: 'More actions' });
    const barTop = (await page.getByRole('navigation', { name: 'Mobile navigation' }).boundingBox())!.y;
    await trigger.scrollIntoViewIfNeeded();
    const t = (await trigger.boundingBox())!;

    await trigger.click();
    const menu = page.getByRole('menu', { name: 'Photo actions' });
    await expect(menu).toBeVisible();
    // There really is no room for it below the button, above the bar
    expect(barTop - (t.y + t.height)).toBeLessThan((await menu.boundingBox())!.height);
    await expect.poll(async () => {
      const m = await menu.boundingBox();
      return m ? m.y + m.height : Infinity;
    }).toBeLessThanOrEqual(t.y);
  });

  test('Dropdown lesson: find Rename behind ⋯ by keyboard, leave without choosing, then decide what stays in view', async ({ page }) => {
    await signUp(page, 'Tidier');
    await page.goto('/concept/dropdown-menu?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/dropdown|drop-down/i)).toHaveCount(0);
    const trigger = lesson.getByRole('button', { name: 'More actions' });
    const menu = lesson.getByRole('menu', { name: 'Photo actions' });
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(lesson.getByText('Lisbon at dusk.jpg')).toBeVisible();
    await expect(reply).toContainText('behind the ⋯ button');
    await next.click();

    // Escape closes it, chooses nothing, and hands focus back to the button
    await trigger.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(reply).toContainText('Escape closed it');
    await next.click();

    const inView = lesson.getByRole('group', { name: 'In view' });
    const inMenu = lesson.getByRole('group', { name: 'In the menu' });
    await inView.getByRole('button', { name: 'Reply' }).click();
    await expect(lesson.getByText(/Reply is hidden/)).toBeVisible();
    await inMenu.getByRole('button', { name: 'Reply' }).click();
    for (const name of ['Forward', 'Mark unread', 'Archive', 'Print']) await inView.getByRole('button', { name }).click();
    await expect(lesson.getByText('Block sender is in view. How often do you do that?')).toBeVisible();
    await expect(next).toHaveCount(0);
    await inView.getByRole('button', { name: 'Block sender' }).click();
    await expect(reply).toContainText('Everyday actions stay in view');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a dropdown menu.');
  });

  test('Shadow lesson: spot the lifted card, move the light, match a height, then press a field in', async ({ page }) => {
    await signUp(page, 'Lamplight');
    await page.goto('/concept/drop-inner-shadows?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/shadow/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'The right one' }).click();
    await expect(reply).toContainText('ceiling light');
    await next.click();

    await lesson.getByLabel('Light position').fill('-0.8');
    await expect(reply).toContainText('slides away from the light');
    await next.click();

    // Too high earns a hint; the menu's height passes
    const height = lesson.getByLabel('How high yours floats');
    await height.fill('4');
    await expect(lesson.getByText('Now it’s higher than the menu.')).toBeVisible();
    await expect(next).toHaveCount(0);
    await height.fill('3');
    await expect(reply).toContainText('Matched.');
    await next.click();

    const looks = lesson.getByRole('group', { name: 'Search box look' });
    await looks.getByRole('button', { name: 'Flat' }).click();
    await expect(lesson.getByText(/any other outlined box/)).toBeVisible();
    await looks.getByRole('button', { name: 'Pressed in' }).click();
    await expect(reply).toContainText('carved into the card');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are drop shadows and inner shadows.');
    await expect(lesson.getByText('Inner shadow', { exact: true })).toBeVisible();
  });

  test('Hover lesson: find the posters that respond, tune the speed on a playlist, then lift without shoving', async ({ page }) => {
    await signUp(page, 'Pointer');
    await page.goto('/concept/hover-transitions?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/hover|transition/i)).toHaveCount(0);
    for (const name of ['Night market', 'Tide tables']) await lesson.getByRole('button', { name }).hover();
    await expect(lesson.getByText('Found 2 of 3')).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Paper boats' }).hover();
    await expect(reply).toContainText('Only three answered');
    await next.click();

    await lesson.getByRole('button', { name: 'Sweep for me' }).click();
    const speed = lesson.getByRole('group', { name: 'Reaction speed' });
    await speed.getByRole('button', { name: /Instant/ }).click();
    await expect(lesson.getByText(/like a light switch/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await speed.getByRole('button', { name: /Quick/ }).click();
    await expect(reply).toContainText('without a trail');
    await next.click();

    const what = lesson.getByRole('group', { name: 'What changes' });
    await what.getByRole('button', { name: 'Widen it' }).click();
    await expect(lesson.getByText(/neighbours got shoved/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await what.getByRole('button', { name: 'Lift it' }).click();
    await expect(reply).toContainText('nothing around it shifts');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a hover transition.');
  });

  test('Whitespace lesson: see why a page feels busy, take its boxes away, then open the gaps', async ({ page }) => {
    await signUp(page, 'Spacer');
    await page.goto('/concept/whitespace-negative-space?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/white ?space|negative space/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Too many lines and boxes' }).click();
    await expect(reply).toContainText('take them away');
    await next.click();

    const unbox = lesson.getByRole('button', { name: /Remove the outline around/ });
    await unbox.first().click();
    await expect(lesson.getByText('3 outlines left.')).toBeVisible();
    await expect(next).toHaveCount(0);
    for (let i = 0; i < 3; i++) await unbox.first().click();
    await expect(reply).toContainText('run into each other');
    await next.click();

    // Too far earns a hint; coming back within reason passes and reports both spacings
    const handle = lesson.getByRole('separator', { name: 'Space between groups' }).first();
    await handle.focus();
    await page.keyboard.press('End');
    await expect(lesson.getByText(/drift apart/)).toBeVisible();
    await expect(next).toHaveCount(0);
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowUp');
    await expect(handle).toHaveAttribute('aria-valuenow', '72');
    await expect(reply).toContainText('Inside a group: 8 px. Between groups: 72 px.');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called whitespace.');
  });

  test('Modal lesson: confirm a delete with focus held inside, choose the dimming, then decide what may interrupt', async ({ page }) => {
    await signUp(page, 'Decider');
    await page.goto('/concept/modal-dialog?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/modal|dialog/i)).toHaveCount(0);
    const del = lesson.getByRole('button', { name: 'Delete', exact: true });
    const box = lesson.getByRole('dialog', { name: 'Delete this note?' });
    const cancel = box.getByRole('button', { name: 'Cancel' });
    const confirm = box.getByRole('button', { name: 'Delete note' });

    // Focus starts on the safe choice, Tab cycles inside, Escape backs out and returns focus to Delete
    await del.click();
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(confirm).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(box).toHaveCount(0);
    await expect(del).toBeFocused();
    await expect(lesson.getByText(/Escape backed out/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await del.click();
    await confirm.click();
    await expect(lesson.getByText('Shopping list deleted')).toBeFocused();
    await expect(reply).toContainText('waited for your answer');
    await next.click();

    const dim = lesson.getByRole('group', { name: 'How dark behind it' });
    await dim.getByRole('button', { name: 'Blackout' }).click();
    await expect(lesson.getByText(/can’t see the note/)).toBeVisible();
    await dim.getByRole('button', { name: 'Dim', exact: true }).click();
    await expect(reply).toContainText('still see the note');
    await next.click();

    const choose = (moment: string, way: string) =>
      lesson.getByRole('group', { name: moment }).getByRole('button', { name: way }).click();
    await choose('Changes saved', 'Stop and ask');
    await expect(lesson.getByText(/dismiss good news/)).toBeVisible();
    await choose('Delete your account?', 'Stop and ask');
    await choose('Changes saved', 'Quiet message');
    await choose('Leave without saving?', 'Stop and ask');
    await expect(next).toHaveCount(0);
    await choose('New: dark mode is here', 'Quiet message');
    await expect(reply).toContainText('can’t be taken back');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a modal dialog.');
  });

  test('Navigation bar lesson: climb back for a link, pin the strip, then mark the current page', async ({ page }) => {
    await signUp(page, 'Wayfinder');
    await page.goto('/concept/navigation-bar?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/navigation|navbar|nav bar/i)).toHaveCount(0);
    const site = lesson.getByRole('navigation', { name: 'Paper Lantern' });
    await site.getByRole('button', { name: 'Events' }).click();
    await expect(reply).toContainText('climb back to the top');
    await next.click();

    // Unpinned, every link costs another climb
    await site.getByRole('button', { name: 'Visit' }).click();
    await expect(lesson.getByText(/had to climb back up again/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('group', { name: 'When you scroll' }).getByRole('button', { name: 'Stays at the top' }).click();
    await expect(site.getByRole('button', { name: 'Visit' })).toBeInViewport();
    await site.getByRole('button', { name: 'Visit' }).click();
    await expect(reply).toContainText('one tap away');
    await next.click();

    const mark = lesson.getByRole('group', { name: 'Mark the current page' });
    await mark.getByRole('button', { name: 'Highlight every link' }).click();
    await expect(lesson.getByText(/nothing is\./)).toBeVisible();
    await mark.getByRole('button', { name: 'Highlight this page' }).click();
    await expect(site.getByRole('button', { name: 'Events' })).toHaveAttribute('aria-current', 'page');
    await expect(reply).toContainText('where am I');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a navigation bar.');
    await expect(lesson.getByText('You are here', { exact: true })).toBeVisible();
  });

  test('Glass lesson: frost and tint a floating header until it reads, give it an edge, then say where it belongs', async ({ page }) => {
    await signUp(page, 'Glazier');
    await page.goto('/concept/backdrop-blur-glass?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/backdrop|glassmorphism/i)).toHaveCount(0);
    const frost = lesson.getByLabel('Frost');
    const tint = lesson.getByLabel('Tint');
    await tint.fill('100');
    await expect(lesson.getByText(/solid strip/)).toBeVisible();
    await tint.fill('70');
    await expect(lesson.getByText(/sharp and busy/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await frost.fill('16');
    await expect(reply).toContainText('no longer fight the text');
    await next.click();

    const edge = lesson.getByRole('group', { name: 'Edge' });
    await edge.getByRole('button', { name: 'Thick border' }).click();
    await expect(lesson.getByText(/looks heavy/)).toBeVisible();
    await edge.getByRole('button', { name: 'Thin line' }).click();
    await expect(reply).toContainText('rim of a glass');
    await next.click();

    await lesson.getByRole('button', { name: 'On a bar or menu that floats over moving content' }).click();
    await expect(reply).toContainText('earns its cost');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called backdrop blur.');
  });

  test('Tabs lesson: dig through a long recipe, switch panels instead, then move between them by keyboard', async ({ page }) => {
    await signUp(page, 'Baker');
    await page.goto('/concept/tabs-segmented-control?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/\btabs\b|segmented/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: '200 g' }).click();
    await expect(lesson.getByText(/Keep looking for the oven/)).toBeVisible();
    await lesson.getByRole('button', { name: '180 °C' }).click();
    await expect(reply).toContainText('That took you');
    await next.click();

    const recipe = lesson.getByRole('tablist', { name: 'Recipe' });
    await recipe.getByRole('tab', { name: 'Notes' }).click();
    await expect(lesson.getByRole('tabpanel')).toContainText('Keeps for');
    await lesson.getByRole('button', { name: '8 slices' }).click();
    await expect(reply).toContainText('the long version took');
    await next.click();

    // A click alone doesn't finish it: the arrow keys do
    await recipe.getByRole('tab', { name: 'Ingredients' }).click();
    await page.keyboard.press('ArrowRight');
    await expect(recipe.getByRole('tab', { name: 'Method' })).toBeFocused();
    await expect(recipe.getByRole('tab', { name: 'Method' })).toHaveAttribute('aria-selected', 'true');
    await expect(next).toHaveCount(0);
    await page.keyboard.press('ArrowRight');
    await expect(reply).toContainText('arrow keys');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are called tabs.');
    await expect(lesson.getByText('Segmented control', { exact: true })).toBeVisible();
  });

  test('Flexbox lesson: push a header to its ends, centre it across, then wrap labels on a phone', async ({ page }) => {
    await signUp(page, 'Joiner');
    await page.goto('/concept/flexbox-one-dimensional?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/flexbox|justify|align-items/i)).toHaveCount(0);
    const spread = lesson.getByRole('group', { name: 'Share the space along the row' });
    await spread.getByRole('button', { name: 'Even gaps' }).click();
    await expect(lesson.getByText(/float in from the edges/)).toBeVisible();
    await spread.getByRole('button', { name: 'Pushed to the ends' }).click();
    await expect(reply).toContainText('whatever space is left');
    await next.click();

    const across = lesson.getByRole('group', { name: 'Line them up across the row' });
    await across.getByRole('button', { name: 'Stretch' }).click();
    await expect(lesson.getByText(/turned into a slab/)).toBeVisible();
    await across.getByRole('button', { name: 'Middles' }).click();
    await expect(reply).toContainText('one shared line');
    await next.click();

    const room = lesson.getByRole('group', { name: 'When they run out of room' });
    await room.getByRole('button', { name: 'Squash them' }).click();
    await expect(lesson.getByText(/break inside their labels/)).toBeVisible();
    await room.getByRole('button', { name: 'Start a new line' }).click();
    await expect(reply).toContainText('new line');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called flexbox.');
  });

  test('Inputs lesson: guess a box by its vanished hint, fix the right one, choose when to check, then clear a search', async ({ page }) => {
    await signUp(page, 'Formfiller');
    await page.goto('/concept/text-search-input?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/input|text field|search field/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'I can’t tell' }).click();
    await expect(reply).toContainText('disappeared the moment');
    await next.click();

    await lesson.getByLabel('Town of birth').fill('Braga');
    await expect(lesson.getByText(/That was your town of birth/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByLabel('Town of birth').fill('Lisbon');
    await lesson.getByLabel('Delivery town').fill('');
    await lesson.getByLabel('Delivery town').fill('Braga');
    await expect(reply).toContainText('You emptied 1 box');
    await next.click();

    // Checking on every key scolds too early; on leaving, it waits and then clears once fixed
    const email = lesson.getByLabel('Email');
    await email.pressSequentially('ana');
    await expect(lesson.getByText(/told you off after one letter/)).toBeVisible();
    await expect(lesson.getByText('Add an @, like ana@studio.pt')).toBeVisible();
    await lesson.getByRole('group', { name: 'When the box checks your typing' }).getByRole('button', { name: 'When you leave the box' }).click();
    await expect(lesson.getByText('Add an @, like ana@studio.pt')).toHaveCount(0);
    await email.click();
    await page.keyboard.press('Tab');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(reply).toContainText('waited until you’d finished');
    await email.fill('ana@studio.pt');
    await expect(email).toHaveAttribute('aria-invalid', 'false');
    await next.click();

    const search = lesson.getByRole('searchbox', { name: 'Search the shop' });
    await lesson.getByRole('button', { name: 'Clear search' }).click();
    await expect(search).toBeFocused();
    await page.keyboard.type('lamp');
    await expect(lesson.getByRole('list', { name: 'Results' }).getByRole('listitem')).toHaveCount(3);
    await expect(reply).toContainText('in one tap');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are text and search inputs.');
  });

  test('Grid lesson: line two rows up on shared columns, span a featured card, then pick what needs both directions', async ({ page }) => {
    await signUp(page, 'Mason');
    await page.goto('/concept/css-grid-systems?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/\bgrid\b/i)).toHaveCount(0);
    await lesson.getByRole('group', { name: 'Each row' }).getByRole('button', { name: 'Shares one set of columns' }).click();
    await expect(reply).toContainText('same six columns');
    await next.click();

    const width = lesson.getByRole('group', { name: 'Featured card width' });
    const height = lesson.getByRole('group', { name: 'Featured card height' });
    await width.getByRole('button', { name: '3 columns' }).click();
    await expect(lesson.getByText(/a banner across the whole width/)).toBeVisible();
    await width.getByRole('button', { name: '2 columns' }).click();
    await expect(lesson.getByText(/one direction only/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await height.getByRole('button', { name: '2 rows' }).click();
    await expect(reply).toContainText('two-by-two');
    await next.click();

    await lesson.getByRole('button', { name: 'A dashboard of cards in different sizes' }).click();
    await expect(reply).toContainText('reads as one piece');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called CSS grid.');
  });

  test('Typography lesson: shorten the lines, open the leading, then tighten a big headline', async ({ page }) => {
    await signUp(page, 'Compositor');
    await page.goto('/concept/typography-scale-hierarchy?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/typograph|line-height|tracking/i)).toHaveCount(0);
    const length = lesson.getByLabel('Line length');
    await length.fill('40');
    await expect(lesson.getByText(/Choppy/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await length.fill('65');
    await expect(reply).toContainText('55 and 75 characters');
    await next.click();

    const lines = lesson.getByLabel('Space between lines');
    await lines.fill('200');
    await expect(lesson.getByText(/drift apart/)).toBeVisible();
    await lines.fill('155');
    await expect(reply).toContainText('one and a half times');
    await next.click();

    const letters = lesson.getByLabel('Letter spacing');
    await letters.fill('50');
    await expect(lesson.getByText(/separate letters/)).toBeVisible();
    await letters.fill('-20');
    await expect(reply).toContainText('read as shapes');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called typography.');
  });

  test('Gradient lesson: tell light from paint, aim the light at the lamp, then match three blends to their jobs', async ({ page }) => {
    await signUp(page, 'Lighter');
    await page.goto('/concept/color-gradients?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/gradient/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'The right' }).click();
    await expect(reply).toContainText('the way a lamp falls');
    await next.click();

    const light = lesson.getByLabel('Light direction');
    await light.fill('200');
    await expect(lesson.getByText(/facing away from the lamp/)).toBeVisible();
    await light.fill('100');
    await expect(lesson.getByText(/Nearly/)).toBeVisible();
    await light.fill('45');
    await expect(reply).toContainText('brighter toward the lamp');
    await next.click();

    const choose = (job: string, kind: string) => lesson.getByRole('group', { name: job }).getByRole('button', { name: kind }).click();
    await choose('Darken the top of a photo', 'Out from a point');
    await expect(lesson.getByText(/runs straight down/)).toBeVisible();
    await choose('Darken the top of a photo', 'Straight across');
    await choose('A soft glow behind a button', 'Out from a point');
    await expect(next).toHaveCount(0);
    await choose('A progress ring at 70%', 'Around a point');
    await expect(reply).toContainText('each suits a different job');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are gradients.');
  });

  test('Spring lesson: compare two switches, calm a wobbling drawer, then throw a parcel into the tray', async ({ page }) => {
    await signUp(page, 'Flicker');
    await page.goto('/concept/spring-physics?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/spring/i)).toHaveCount(0);
    await lesson.getByRole('switch', { name: 'Second' }).click();
    await expect(lesson.getByRole('switch', { name: 'Second' })).toHaveAttribute('aria-checked', 'true');
    await lesson.getByRole('button', { name: 'The second' }).click();
    await expect(reply).toContainText('turns around mid-move');
    await next.click();

    const tension = lesson.getByLabel('Tension');
    const friction = lesson.getByLabel('Friction');
    await friction.fill('60');
    await expect(lesson.getByText(/creeps into place/)).toBeVisible();
    await tension.fill('300');
    await expect(next).toHaveCount(0);
    await friction.fill('22');
    await expect(reply).toContainText('no duration to set');
    await next.click();

    const parcel = lesson.getByRole('button', { name: /^Parcel/ });
    await parcel.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(lesson.getByText(/It slid back/)).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(reply).toContainText('speed you threw it');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called spring animation.');
  });

  test('Contrast lesson: make a caption readable but quiet, again for dark, then mark status without colour alone', async ({ page }) => {
    await signUp(page, 'Squinter');
    await page.goto('/concept/color-contrast-legibility?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/contrast|wcag/i)).toHaveCount(0);
    const caption = lesson.getByLabel('Caption lightness');
    await caption.fill('60');
    await expect(lesson.getByText(/Too faint at 2\.\d : 1/)).toBeVisible();
    await caption.fill('10');
    await expect(lesson.getByText(/as loud as the title/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await caption.fill('35');
    await expect(reply).toContainText('at least 4.5 times');
    await next.click();

    // The grey that passed on white fails on black
    await caption.fill('40');
    await expect(lesson.getByText(/sinks into black/)).toBeVisible();
    await caption.fill('90');
    await expect(lesson.getByText(/as bright as the title/)).toBeVisible();
    await caption.fill('65');
    await expect(reply).toContainText('Each theme needs its own grey');
    await next.click();

    await lesson.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Without colour' }).click();
    await expect(lesson.getByText(/look the same/)).toBeVisible();
    await lesson.getByRole('group', { name: 'Mark overdue with' }).getByRole('button', { name: 'Colour, a word and an icon' }).click();
    await expect(lesson.getByRole('list', { name: 'Invoices' }).getByText('Overdue')).toHaveCount(2);
    await expect(reply).toContainText('carry the meaning');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called contrast.');
  });

  test('Popover lesson: find an icon by its hint, change a chart from a small card, then say what a hint may hold', async ({ page }) => {
    await signUp(page, 'Annotator');
    await page.goto('/concept/popover-tooltip?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/tooltip|popover/i)).toHaveCount(0);
    const tools = lesson.getByRole('toolbar', { name: 'Formatting' });
    await tools.getByRole('button', { name: 'Bold' }).hover();
    await expect(tools.getByText('Bold', { exact: true })).toBeVisible();
    await tools.getByRole('button', { name: 'Add link' }).click();
    await expect(lesson.getByText(/That was Add link/)).toBeVisible();
    await tools.getByRole('button', { name: 'Comment' }).click();
    await expect(reply).toContainText('named itself');
    await next.click();

    // Focus moves in, Escape hands it back to the trigger, and nothing dims
    const gear = lesson.getByRole('button', { name: 'Chart settings' });
    const card = lesson.getByRole('dialog', { name: 'Chart settings' });
    await gear.click();
    await expect(card.getByRole('button', { name: 'Daily' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(card).toHaveCount(0);
    await expect(gear).toBeFocused();
    await gear.click();
    await card.getByRole('button', { name: 'Weekly' }).click();
    await expect(lesson.getByText('Last 4 weeks')).toBeVisible();
    await expect(reply).toContainText('Nothing dimmed');
    await next.click();

    await lesson.getByRole('button', { name: 'The name of an icon button' }).click();
    await expect(reply).toContainText('keyboard focus');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are tooltips and popovers.');
  });

  test('Scroll lesson: read a story that reveals as you go, scrub a route back and forth, then pick when to reveal', async ({ page }) => {
    await signUp(page, 'Scroller');
    await page.goto('/concept/scroll-triggered-reveal?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/scroll-trigger|scrubb|intersection/i)).toHaveCount(0);
    await lesson.getByLabel('Harbour story').evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(reply).toContainText('arrived as you reached it');
    await next.click();

    const route = lesson.getByLabel('Route to the lighthouse');
    await route.evaluate((el) => {
      el.scrollTop = 0.6 * (el.scrollHeight - el.clientHeight);
    });
    await expect(lesson.getByText('Now scroll back up a little.')).toBeVisible();
    await route.evaluate((el) => {
      el.scrollTop = 0.4 * (el.scrollHeight - el.clientHeight);
    });
    await expect(reply).toContainText('like a video you scrub');
    await next.click();

    const when = lesson.getByRole('group', { name: 'Reveal each picture when' });
    await when.getByRole('button', { name: 'All of it is in view' }).click();
    await expect(lesson.getByText(/never appears/)).toBeVisible();
    await when.getByRole('button', { name: 'A third is in view' }).click();
    await expect(reply).toContainText('even a tall one');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called scroll-triggered motion.');
  });

  test('Accordion lesson: dig through an open FAQ, open one folded answer, then compare two side by side', async ({ page }) => {
    await signUp(page, 'Folder');
    await page.goto('/concept/accordion-disclosure?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/accordion|progressive disclosure/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: /Bikes travel free/ }).click();
    await expect(lesson.getByText('Not that one. When does the café close?')).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('button', { name: /café car is open until 23:00/ }).click();
    await expect(reply).toContainText('read your way through');
    await next.click();

    const dog = lesson.getByRole('button', { name: 'Can I travel with my dog?' });
    await expect(dog).toHaveAttribute('aria-expanded', 'false');
    await expect(lesson.getByText(/Dogs travel free/)).toHaveCount(0);
    await dog.click();
    await expect(lesson.getByRole('region', { name: 'Can I travel with my dog?' })).toContainText('Dogs travel free');
    await expect(reply).toContainText('eight questions');
    await next.click();

    const couchette = lesson.getByRole('button', { name: 'What is a couchette?' });
    await couchette.click();
    await lesson.getByRole('button', { name: 'What is a sleeper cabin?' }).click();
    await expect(couchette).toHaveAttribute('aria-expanded', 'false');
    await expect(lesson.getByText(/closed the other/)).toBeVisible();
    await lesson.getByRole('group', { name: 'When you open one' }).getByRole('button', { name: 'Keep the others open' }).click();
    await couchette.click();
    await expect(reply).toContainText('compare answers');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called an accordion.');
  });

  test('Hairlines lesson: quieten heavy dividers, stop doubled seams, then give a dark button a visible focus ring', async ({ page }) => {
    await signUp(page, 'Liner');
    await page.goto('/concept/borders-hairlines?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/hairline|focus ring/i)).toHaveCount(0);
    const strength = lesson.getByLabel('Line strength');
    await strength.fill('2');
    await expect(lesson.getByText(/rows run together/)).toBeVisible();
    await strength.fill('12');
    await expect(lesson.getByText(/Thick lines box every row/)).toBeVisible();
    await lesson.getByRole('group', { name: 'Line weight' }).getByRole('button', { name: '1 px' }).click();
    await expect(reply).toContainText('you notice the rows');
    await next.click();

    const seams = lesson.getByRole('group', { name: 'Where tiles meet' });
    await seams.getByRole('button', { name: 'No lines' }).click();
    await expect(lesson.getByText(/melt into each other/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await seams.getByRole('button', { name: 'One shared line' }).click();
    await expect(reply).toContainText('same thickness');
    await next.click();

    const ring = lesson.getByRole('group', { name: 'Focus ring' });
    await ring.getByRole('button', { name: 'Ring touching the button' }).click();
    await expect(lesson.getByText(/look bigger/)).toBeVisible();
    await ring.getByRole('button', { name: 'Ring with a gap' }).click();
    await expect(reply).toContainText('sliver of page colour');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are hairlines and focus rings.');
  });

  test('Micro-interaction lesson: press a silent button, make it answer with a tick, then time the tick', async ({ page }) => {
    await signUp(page, 'Presser');
    await page.goto('/concept/micro-interactions?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');
    const copy = lesson.getByRole('button', { name: /^(Copy link|Copied)$/ });

    await expect(page.getByText(/micro-?interaction/i)).toHaveCount(0);
    await copy.click();
    await copy.click();
    await expect(lesson.getByText(/You pressed it 2 times/)).toBeVisible();
    await lesson.getByRole('button', { name: 'I can’t tell' }).click();
    await expect(reply).toContainText('Nothing on screen changed');
    await next.click();

    const after = lesson.getByRole('group', { name: 'After a press, the button' });
    await after.getByRole('button', { name: 'Opens a message box' }).click();
    await copy.click();
    const box = lesson.getByRole('alertdialog', { name: 'Copied' });
    await box.getByRole('button', { name: 'OK' }).click();
    await expect(box).toHaveCount(0);
    await expect(lesson.getByText(/for a job this small/)).toBeVisible();
    await after.getByRole('button', { name: 'Turns into a tick' }).click();
    await copy.click();
    await expect(lesson.getByRole('button', { name: 'Copied' })).toBeVisible();
    await expect(reply).toContainText('nothing to dismiss');
    await next.click();

    const hold = lesson.getByLabel('Tick stays for');
    await copy.click();
    await expect(lesson.getByText(/Gone before your eyes/)).toBeVisible();
    await hold.fill('40');
    await copy.click();
    await expect(lesson.getByText(/looks stuck/)).toBeVisible();
    await hold.fill('15');
    await copy.click();
    await expect(reply).toContainText('ready again');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a micro-interaction.');
  });

  test('Spacing lesson: pick the calmer card, snap its gaps to a scale, then tie headings to their text', async ({ page }) => {
    await signUp(page, 'Spacer');
    await page.goto('/concept/spacing-scale-rhythm?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/spacing scale|vertical rhythm|8-point/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'The right' }).click();
    await expect(reply).toContainText('short list of sizes');
    await next.click();

    const loose = lesson.getByRole('button', { name: /Snap it to the scale/ });
    await expect(loose).toHaveCount(5);
    await lesson.getByRole('button', { name: 'Gap above the title: 21 pixels. Snap it to the scale' }).click();
    await expect(lesson.getByText('21 became 24. 4 to go.')).toBeVisible();
    await expect(next).toHaveCount(0);
    for (let i = 0; i < 4; i++) await loose.first().click();
    await expect(reply).toContainText('same short list');
    await next.click();

    const above = lesson.getByLabel('Space above each heading');
    const below = lesson.getByLabel('Space below each heading');
    await below.fill('24');
    await expect(lesson.getByText(/floats halfway/)).toBeVisible();
    await below.fill('8');
    await expect(lesson.getByText(/crowd each other/)).toBeVisible();
    await above.fill('32');
    await expect(reply).toContainText('ties each heading');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a spacing scale.');
  });

  test('Elevation lesson: lift a dark menu with light, step a whole stack, then see shadows do it in light mode', async ({ page }) => {
    await signUp(page, 'Stacker');
    await page.goto('/concept/layering-elevation-depth?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/elevation|layering/i)).toHaveCount(0);
    const lift = lesson.getByRole('group', { name: 'Make the menu stand out with' });
    await lift.getByRole('button', { name: 'A deeper shadow' }).click();
    await expect(lesson.getByText(/can’t get any darker/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lift.getByRole('button', { name: 'A lighter surface' }).click();
    await expect(reply).toContainText('catches more light');
    await next.click();

    await lesson.getByLabel('Card lightness').fill('6');
    await expect(lesson.getByText(/step lighter than the card/)).toBeVisible();
    await lesson.getByLabel('Menu lightness').fill('35');
    await expect(lesson.getByText(/grey slab/)).toBeVisible();
    await lesson.getByLabel('Menu lightness').fill('12');
    await expect(reply).toContainText('without a single border');
    await next.click();

    await lesson.getByRole('button', { name: 'A soft shadow underneath' }).click();
    await expect(reply).toContainText('shadow does the lifting');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called elevation.');
  });

  test('Alignment lesson: reveal jagged edges, snap a card onto one line, then line a list up with its heading', async ({ page }) => {
    await signUp(page, 'Plumber');
    await page.goto('/concept/alignment-grid-edges?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/alignment|plumb line/i)).toHaveCount(0);
    const edges = lesson.getByRole('button', { name: 'Show the left edges' });
    await edges.click();
    await expect(edges).toHaveAttribute('aria-pressed', 'true');
    await lesson.getByRole('button', { name: 'Its pieces start at different places' }).click();
    await expect(reply).toContainText('five different left edges');
    await next.click();

    const loose = lesson.getByRole('button', { name: /onto the line$/ });
    await expect(loose).toHaveCount(4);
    await lesson.getByRole('button', { name: 'Move the title onto the line' }).click();
    await expect(lesson.getByText('3 still off the line.')).toBeVisible();
    await expect(next).toHaveCount(0);
    for (let i = 0; i < 3; i++) await loose.first().click();
    await expect(reply).toContainText('One edge, top to bottom');
    await next.click();

    const space = lesson.getByRole('group', { name: 'Space before each trip' });
    await space.getByRole('button', { name: '32 px' }).click();
    await expect(lesson.getByText(/further in than the heading/)).toBeVisible();
    await space.getByRole('button', { name: '24 px' }).click();
    await expect(reply).toContainText('share one edge');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called alignment.');
  });

  test('Toast lesson: confirm every archive, then archive instantly and undo, then say what a toast may carry', async ({ page }) => {
    await signUp(page, 'Archivist');
    await page.goto('/concept/toast-notification?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/toast|snackbar/i)).toHaveCount(0);
    const ask = lesson.getByRole('alertdialog', { name: 'Archive this conversation?' });
    await lesson.getByRole('button', { name: 'Archive Harbour Weekly' }).click();
    await ask.getByRole('button', { name: 'Archive' }).click();
    await expect(lesson.getByRole('button', { name: 'Archive Harbour Weekly' })).toHaveCount(0);
    await expect(next).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Archive Lantern Shop' }).click();
    await ask.getByRole('button', { name: 'Archive' }).click();
    await expect(reply).toContainText('always going to answer');
    await next.click();

    await expect(lesson.getByRole('button', { name: 'Archive Harbour Weekly' })).toBeVisible();
    await lesson.getByRole('button', { name: 'Archive Rui' }).click();
    await expect(lesson.getByRole('alertdialog')).toHaveCount(0);
    await expect(lesson.getByText('Rui archived')).toBeVisible();
    await lesson.getByRole('button', { name: 'Undo' }).click();
    await expect(lesson.getByRole('button', { name: 'Archive Rui' })).toBeVisible();
    await expect(reply).toContainText('leaves by itself');
    await next.click();

    await lesson.getByRole('button', { name: /Message archived/ }).click();
    await expect(reply).toContainText('get out of the way');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a toast.');
  });

  test('Loading lesson: stare at a frozen wait, match spinners and bars to jobs, then calm a spinner’s pace', async ({ page }) => {
    await signUp(page, 'Waiter');
    await page.goto('/concept/skeleton-loading-motion?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/loading indicator|loader|infinite loop/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'No way to tell' }).click();
    await expect(reply).toContainText('look exactly the same');
    await next.click();

    const photos = lesson.getByRole('group', { name: 'Uploading 240 photos' });
    await photos.getByRole('button', { name: 'A spinner' }).click();
    await expect(lesson.getByText(/A spinner hides all of that/)).toBeVisible();
    await photos.getByRole('button', { name: 'A bar that fills' }).click();
    await lesson.getByRole('group', { name: 'Checking your password' }).getByRole('button', { name: 'A spinner' }).click();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('group', { name: 'Exporting a 2-minute video' }).getByRole('button', { name: 'A bar that fills' }).click();
    await expect(reply).toContainText('can count what’s done');
    await next.click();

    const turn = lesson.getByLabel('One turn every');
    await turn.fill('3');
    await expect(lesson.getByText(/Frantic/)).toBeVisible();
    await turn.fill('10');
    await expect(reply).toContainText('one turn a second');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are loading indicators.');
  });

  test('Opacity lesson: pick ink that suits every surface, shade a photo behind words, then fade an unavailable button', async ({ page }) => {
    await signUp(page, 'Glazier');
    await page.goto('/concept/opacity-transparency?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/opacity|transparency|scrim|alpha/i)).toHaveCount(0);
    const ink = lesson.getByRole('group', { name: 'Small text colour' });
    await ink.getByRole('button', { name: 'Solid grey' }).click();
    await expect(lesson.getByText(/like dirt on the yellow/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await ink.getByRole('button', { name: 'See-through black' }).click();
    await expect(reply).toContainText('One colour, every surface');
    await next.click();

    const shade = lesson.getByLabel('Shade behind the words');
    await shade.fill('20');
    await expect(lesson.getByText(/breaks up over the bright parts/)).toBeVisible();
    await shade.fill('90');
    await expect(lesson.getByText(/the photo has gone/)).toBeVisible();
    await shade.fill('55');
    await expect(reply).toContainText('evens out');
    await next.click();

    const off = lesson.getByRole('group', { name: 'While the box is unticked, the button' });
    await off.getByRole('button', { name: 'Disappears' }).click();
    await expect(lesson.getByText(/no sign a button is coming/)).toBeVisible();
    await off.getByRole('button', { name: 'Fades back' }).click();
    await expect(reply).toContainText('says why');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called opacity.');
  });

  test('Skeleton lesson: watch a feed jump, hold its shape while loading, then turn an empty page into a start', async ({ page }) => {
    await signUp(page, 'Loader');
    await page.goto('/concept/skeleton-empty-state?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/skeleton|empty state/i)).toHaveCount(0);
    await expect(lesson.getByText(/jumped down the moment/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('group', { name: 'While posts load, show' }).getByRole('button', { name: 'Grey shapes of the posts' }).click();
    await expect(reply).toContainText('nothing moved');
    await next.click();

    const show = lesson.getByRole('group', { name: 'With no projects yet, show' });
    await expect(lesson.getByText('No data', { exact: true })).toBeVisible();
    await show.getByRole('button', { name: 'A picture' }).click();
    await expect(lesson.getByText(/how do you start/)).toBeVisible();
    await show.getByRole('button', { name: 'What goes here, and a way to start' }).click();
    await lesson.getByRole('button', { name: 'New project' }).click();
    await expect(lesson.getByText('Untitled project')).toBeVisible();
    await expect(reply).toContainText('start here');
    await next.click();

    await lesson.getByRole('button', { name: 'Loading a page whose layout you already know' }).click();
    await expect(reply).toContainText('doesn’t jump');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are skeleton screens and empty states.');
  });

  test('Proximity lesson: puzzle over a floating label, split a list with space, then set Delete apart', async ({ page }) => {
    await signUp(page, 'Grouper');
    await page.goto('/concept/proximity-grouping?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/proximity|gestalt/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Could be either' }).click();
    await expect(reply).toContainText('nothing says which');
    await next.click();

    const split = lesson.getByLabel('Space before the payment rows');
    await split.fill('12');
    await expect(lesson.getByText(/one long list/)).toBeVisible();
    await split.fill('20');
    await expect(lesson.getByText('A little clearer. More.')).toBeVisible();
    await expect(next).toHaveCount(0);
    await split.fill('28');
    await expect(reply).toContainText('two groups');
    await next.click();

    const put = lesson.getByRole('group', { name: 'Put Delete' });
    await put.getByRole('button', { name: 'Bolder, with the others' }).click();
    await expect(lesson.getByText(/loudest button/)).toBeVisible();
    await put.getByRole('button', { name: 'Apart, at the far end' }).click();
    await expect(reply).toContainText('harder to hit');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called proximity.');
  });

  test('Transitions lesson: give forward and back a direction, set the slide length, then choose for tabs', async ({ page }) => {
    await signUp(page, 'Navigator');
    await page.goto('/concept/page-view-transitions?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');
    const back = lesson.getByRole('button', { name: 'Settings', exact: true });

    await expect(page.getByText(/transition/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Notifications' }).click();
    await expect(lesson.getByText(/Did you go deeper/)).toBeVisible();
    await back.click();
    const way = lesson.getByRole('group', { name: 'Opening a page brings it in' });
    await way.getByRole('button', { name: 'From the left' }).click();
    await lesson.getByRole('button', { name: 'Privacy' }).click();
    await expect(lesson.getByText(/Forward and back now feel alike/)).toBeVisible();
    await way.getByRole('button', { name: 'From the right' }).click();
    await lesson.getByRole('button', { name: 'Display' }).click();
    await expect(lesson.getByText('Now go back.')).toBeVisible();
    await back.click();
    await expect(reply).toContainText('feel where you are');
    await next.click();

    await lesson.getByRole('button', { name: 'Sounds' }).click();
    await expect(lesson.getByText(/waiting for the slide/)).toBeVisible();
    await back.click();
    await lesson.getByLabel('Slide length').fill('300');
    await lesson.getByRole('button', { name: 'Sounds' }).click();
    await expect(reply).toContainText('never wait for it');
    await next.click();

    await lesson.getByRole('button', { name: 'A quick fade, or straight away' }).click();
    await expect(reply).toContainText('Tabs are neighbours');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are page transitions.');
  });

  test('Responsive lesson: squeeze a shop to phone width, let its grid reflow, then size filters for a thumb', async ({ page }) => {
    await signUp(page, 'Squeezer');
    await page.goto('/concept/responsive-breakpoints?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/responsive|breakpoint/i)).toHaveCount(0);
    await lesson.getByLabel('Screen width').fill('400');
    await expect(reply).toContainText('sliver');
    await next.click();

    const cols = lesson.getByRole('group', { name: 'Product columns' });
    await cols.getByRole('button', { name: 'Always 1' }).click();
    await expect(lesson.getByText(/one huge card per row/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await cols.getByRole('button', { name: 'As many as fit' }).click();
    await expect(reply).toContainText('as many as there’s room for');
    await next.click();

    const touch = lesson.getByRole('group', { name: 'Filter buttons on a phone' });
    await touch.getByRole('button', { name: '28 px tall, like desktop' }).click();
    await expect(lesson.getByText(/lands on two buttons/)).toBeVisible();
    await touch.getByRole('button', { name: 'At least 44 px tall' }).click();
    await expect(reply).toContainText('Forty-four pixels');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called responsive design.');
  });

  test('Breadcrumbs lesson: climb from a searched chair to its shelf, jump to the last page, then say what the trail shows', async ({ page }) => {
    await signUp(page, 'Climber');
    await page.goto('/concept/breadcrumbs-pagination?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/breadcrumb|pagination/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(lesson.getByText(/not to where this chair lives/)).toBeVisible();
    await lesson.getByRole('group', { name: 'Above the title, show' }).getByRole('button', { name: 'The way down to this page' }).click();
    await lesson.getByRole('button', { name: 'Furniture' }).click();
    await expect(lesson.getByText(/higher than you needed/)).toBeVisible();
    await lesson.getByRole('button', { name: 'Chairs' }).click();
    await expect(reply).toContainText('step straight up a level');
    await next.click();

    const pager = lesson.getByRole('navigation', { name: 'Pages' });
    for (let i = 0; i < 3; i++) await pager.getByRole('button', { name: 'Next page' }).click();
    await expect(lesson.getByText('7 more clicks to go. Is there a quicker way?')).toBeVisible();
    await lesson.getByRole('group', { name: 'Under the list, show' }).getByRole('button', { name: 'Page numbers too' }).click();
    await pager.getByRole('button', { name: 'Page 11' }).click();
    await expect(reply).toContainText('jump instead of stepping');
    await next.click();

    await lesson.getByRole('button', { name: 'Where this page lives in the site' }).click();
    await expect(reply).toContainText('levels above the page');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are breadcrumbs and pagination.');
  });

  test('Grain lesson: speckle away a banded sky, feel paper in a poster, then keep the speckle behind small print', async ({ page }) => {
    await signUp(page, 'Printer');
    await page.goto('/concept/noise-grain-texture?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/grain|noise/i)).toHaveCount(0);
    const speckle = lesson.getByLabel('Speckle');
    await speckle.fill('10');
    await expect(lesson.getByText(/count the stripes/)).toBeVisible();
    await speckle.fill('80');
    await expect(lesson.getByText(/dirty lens/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await speckle.fill('40');
    await expect(reply).toContainText('one smooth fade');
    await next.click();

    await lesson.getByRole('button', { name: 'The right' }).click();
    await expect(reply).toContainText('ink on a real surface');
    await next.click();

    const put = lesson.getByRole('group', { name: 'Put the speckle' });
    await put.getByRole('button', { name: 'Over everything' }).click();
    await expect(lesson.getByText(/fuzzy and harder to read/)).toBeVisible();
    await put.getByRole('button', { name: 'Behind the words only' }).click();
    await expect(reply).toContainText('stays sharp');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called grain.');
  });

  test('Shared element lesson: make a filter highlight slide, grow an album from its cover, then pick when it helps', async ({ page }) => {
    await signUp(page, 'Follower');
    await page.goto('/concept/shared-layout-morph?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/shared element|morph/i)).toHaveCount(0);
    const how = lesson.getByRole('group', { name: 'When you pick another filter, the highlight' });
    await lesson.getByRole('tab', { name: 'Unread' }).click();
    await expect(lesson.getByText(/It teleports/)).toBeVisible();
    await how.getByRole('button', { name: 'Fades across' }).click();
    await lesson.getByRole('tab', { name: 'Sent' }).click();
    await expect(lesson.getByText(/two highlights/)).toBeVisible();
    await how.getByRole('button', { name: 'Slides over' }).click();
    await lesson.getByRole('tab', { name: 'Starred' }).click();
    await expect(reply).toContainText('One highlight slid');
    await next.click();

    await lesson.getByRole('button', { name: 'Open Low Tide' }).click();
    await expect(lesson.getByText(/Did it come from the one you tapped/)).toBeVisible();
    await lesson.getByRole('group', { name: 'Opening an album' }).getByRole('button', { name: 'Grows from the cover' }).click();
    await lesson.getByRole('button', { name: 'Open Lanterns' }).click();
    await expect(reply).toContainText('cover you tapped grew');
    await next.click();

    await lesson.getByRole('button', { name: 'When one thing moves to a new place or size' }).click();
    await expect(reply).toContainText('keeps your eye on it');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a shared element transition.');
  });

  test('Glow lesson: light a dark card from above, mark who is speaking, then say where soft light belongs', async ({ page }) => {
    await signUp(page, 'Lighter');
    await page.goto('/concept/glow-ambient-lighting?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/\brim\b|glow|specular|halo/i)).toHaveCount(0);
    const light = lesson.getByRole('group', { name: 'Light the card with' });
    await light.getByRole('button', { name: 'Neon all round' }).click();
    await expect(lesson.getByText(/neon sign/)).toBeVisible();
    await light.getByRole('button', { name: 'An outline' }).click();
    await expect(lesson.getByText(/drawn, not lit/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await light.getByRole('button', { name: 'A fine line on top' }).click();
    await expect(reply).toContainText('stands off the page');
    await next.click();

    const mark = lesson.getByRole('group', { name: 'Mark the speaker with' });
    await mark.getByRole('button', { name: 'Light around everyone' }).click();
    await expect(lesson.getByText(/nobody stands out/)).toBeVisible();
    await mark.getByRole('button', { name: 'Soft light around the speaker' }).click();
    await expect(reply).toContainText('nothing else is lit');
    await next.click();

    await lesson.getByRole('button', { name: 'On what’s live or active right now' }).click();
    await expect(reply).toContainText('this, now');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called rim light and glow.');
  });

  test('Menu lesson: find billing in a bare list and in groups, jump to a setting by typing, then pick what helps newcomers', async ({ page }) => {
    await signUp(page, 'Jumper');
    await page.goto('/concept/mega-menu-command?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/mega|command|palette/i)).toHaveCount(0);
    await lesson.getByRole('button', { name: 'Payments' }).click();
    await expect(lesson.getByText(/none says which one makes bills/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await lesson.getByRole('group', { name: 'The Products menu shows' }).getByRole('button', { name: 'Groups with a line each' }).click();
    await lesson.getByRole('button', { name: /^Invoicing/ }).click();
    await expect(reply).toContainText('scan the whole product');
    await next.click();

    await lesson.getByRole('button', { name: /Search or jump to/ }).click();
    const box = lesson.getByRole('combobox', { name: 'Jump to' });
    await box.fill('pass');
    await box.press('Enter');
    await expect(lesson.getByText(/That opened “Change password”/)).toBeVisible();
    await page.keyboard.press('Control+k');
    await box.fill('two');
    await expect(lesson.getByRole('option', { name: 'Turn on two-step login' })).toBeVisible();
    await box.press('Enter');
    await expect(reply).toContainText('straight there');
    await next.click();

    await lesson.getByRole('button', { name: 'The menu that lays everything out' }).click();
    await expect(reply).toContainText('whole map');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are mega menus and command palettes.');
  });

  test('Parallax lesson: give a layered picture depth, calm an overdone one, then keep the words with the page', async ({ page }) => {
    await signUp(page, 'Hiker');
    await page.goto('/concept/parallax-depth?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/parallax/i)).toHaveCount(0);
    const scroll = lesson.getByLabel('Scroll the page');
    await scroll.fill('60');
    await expect(lesson.getByText(/like a flat photo/)).toBeVisible();
    const way = lesson.getByRole('group', { name: 'The far hills move' });
    await way.getByRole('button', { name: 'Faster than the front' }).click();
    await scroll.fill('30');
    await expect(lesson.getByText(/race past the near ground/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await way.getByRole('button', { name: 'Slower than the front' }).click();
    await scroll.fill('70');
    await expect(reply).toContainText('now it has depth');
    await next.click();

    const amount = lesson.getByLabel('How much slower the far layers move');
    await amount.fill('5');
    await expect(lesson.getByText(/still feels flat/)).toBeVisible();
    await amount.fill('80');
    await expect(lesson.getByText(/seems to tear/)).toBeVisible();
    await amount.fill('20');
    await expect(reply).toContainText('without noticing the trick');
    await next.click();

    await lesson.getByRole('button', { name: 'No, words move with the page' }).click();
    await expect(reply).toContainText('hard to read');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called parallax.');
  });

  test('Density lesson: tighten a daily order list, give a first visit room, then say how much a screen should hold', async ({ page }) => {
    await signUp(page, 'Scanner');
    await page.goto('/concept/content-density-balance?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/densit|dense|scannab/i)).toHaveCount(0);
    const rows = lesson.getByLabel('Row height');
    await rows.fill('56');
    await expect(lesson.getByText('Only 5 orders on screen. You’d scroll all morning.')).toBeVisible();
    await rows.fill('28');
    await expect(lesson.getByText(/Rows touch now/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await rows.fill('40');
    await expect(reply).toContainText('7 on screen');
    await next.click();

    const welcome = lesson.getByRole('group', { name: 'The welcome page shows' });
    await welcome.getByRole('button', { name: 'Everything at once' }).click();
    await expect(lesson.getByText(/can’t tell where to start/)).toBeVisible();
    await welcome.getByRole('button', { name: 'One idea, with room' }).click();
    await expect(reply).toContainText('knows what to do first');
    await next.click();

    await lesson.getByRole('button', { name: 'It depends on who’s looking, and how often' }).click();
    await expect(reply).toContainText('need room');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called content density.');
  });

  test('Clipping lesson: end an overflowing row with a fade, uncover a photo with a crisp edge, then help a cut-off chart', async ({ page }) => {
    await signUp(page, 'Cutter');
    await page.goto('/concept/clipping-image-masking?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/mask|clip/i)).toHaveCount(0);
    const edge = lesson.getByRole('group', { name: 'At the right edge, the row' });
    await edge.getByRole('button', { name: 'Wraps onto more lines' }).click();
    await expect(lesson.getByText(/rows of buttons pushing the page down/)).toBeVisible();
    await edge.getByRole('button', { name: 'Cuts off' }).click();
    await expect(lesson.getByText(/Half a button, sliced off/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await edge.getByRole('button', { name: 'Fades out' }).click();
    await expect(reply).toContainText('there’s more this way');
    await next.click();

    const arrive = lesson.getByRole('group', { name: 'The new photo arrives by' });
    await arrive.getByRole('button', { name: 'Sliding in' }).click();
    await expect(lesson.getByText(/travelled in from outside/)).toBeVisible();
    await arrive.getByRole('button', { name: 'Being uncovered' }).click();
    await expect(reply).toContainText('Only the edge moves');
    await next.click();

    await lesson.getByRole('button', { name: 'Fade the edge and let it scroll' }).click();
    await expect(reply).toContainText('scrolling gets them there');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are fade masks and clipping paths.');
  });

  test('Magnetic lesson: make a hero button lean toward the pointer, tame its pull, then keep it for one button', async ({ page }) => {
    await signUp(page, 'Pointer');
    await page.goto('/concept/magnetic-cursor-pull?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/magnet/i)).toHaveCount(0);
    const play = await lesson.getByRole('button', { name: 'Play reel' }).boundingBox();
    if (!play) throw new Error('Play reel button has no box');
    const nearPlay = () => page.mouse.move(play.x + play.width / 2 + 60, play.y + play.height / 2 + 10, { steps: 5 });
    await nearPlay();
    await expect(lesson.getByText(/It just sits there/)).toBeVisible();
    await lesson.getByRole('group', { name: 'When the pointer comes near, the button' }).getByRole('button', { name: 'Leans toward it' }).click();
    await expect(lesson.getByText('Now move your pointer near the button.')).toBeVisible();
    await nearPlay();
    await expect(reply).toContainText('sprang back');
    await next.click();

    const pull = lesson.getByLabel('Pull');
    await pull.fill('20');
    await expect(lesson.getByText(/runs away from where you aimed/)).toBeVisible();
    await pull.fill('1');
    await expect(lesson.getByText(/can’t feel it/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await pull.fill('8');
    await expect(reply).toContainText('stays where you aim');
    await next.click();

    await lesson.getByRole('button', { name: 'On one signature button, like the main hero action' }).click();
    await expect(reply).toContainText('signature, not a system');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a magnetic hover.');
  });

  test('Mesh lesson: give a dark banner soft pools of colour, turn them down behind the name, then say where they belong', async ({ page }) => {
    await signUp(page, 'Dusk');
    await page.goto('/concept/gradient-mesh-aurora?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/mesh|aurora/i)).toHaveCount(0);
    const fill = lesson.getByRole('group', { name: 'Colour the background with' });
    await fill.getByRole('button', { name: 'One straight fade' }).click();
    await expect(lesson.getByText(/a diagonal stripe/)).toBeVisible();
    await fill.getByRole('button', { name: 'One flat colour' }).click();
    await expect(lesson.getByText(/no atmosphere/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await fill.getByRole('button', { name: 'Soft pools of colour' }).click();
    await expect(reply).toContainText('light in a room');
    await next.click();

    const strength = lesson.getByLabel('Colour strength');
    await strength.fill('80');
    await expect(lesson.getByText(/fights the name/)).toBeVisible();
    await strength.fill('5');
    await expect(lesson.getByText(/barely see the colour/)).toBeVisible();
    await strength.fill('35');
    await expect(reply).toContainText('still feels lit');
    await next.click();

    await lesson.getByRole('button', { name: 'Behind a big headline or hero picture' }).click();
    await expect(reply).toContainText('sets the mood');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('That’s called a mesh gradient.');
  });

  test('3D lesson: pull a screen apart into its layers, pick a natural lens, then say when depth helps', async ({ page }) => {
    await signUp(page, 'Camera');
    await page.goto('/concept/perspective-3d-transforms?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/\b3d\b|perspective|transform/i)).toHaveCount(0);
    const spread = lesson.getByLabel('Tilt and pull the layers apart');
    await spread.fill('30');
    await expect(lesson.getByText(/only starting to separate/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await spread.fill('70');
    await expect(reply).toContainText('message on top');
    await next.click();

    const lens = lesson.getByRole('group', { name: 'Look through' });
    await lens.getByRole('button', { name: 'No lens, like a drawing' }).click();
    await expect(lesson.getByText(/like a technical drawing/)).toBeVisible();
    await lens.getByRole('button', { name: 'A wide lens, close up' }).click();
    await expect(lesson.getByText(/near corner balloons/)).toBeVisible();
    await lens.getByRole('button', { name: 'A long lens, far back' }).click();
    await expect(reply).toContainText('stretching settles');
    await next.click();

    await lesson.getByRole('button', { name: 'Showing how layers stack, or flipping a card over' }).click();
    await expect(reply).toContainText('depth is the point');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are 3D transforms.');
  });

  test('Blend lesson: make three photographers’ photos one set, mix the yellow like ink, then say when it’s worth it', async ({ page }) => {
    await signUp(page, 'Editor');
    await page.goto('/concept/blend-modes-duotone?from=explore');
    const lesson = page.getByTestId('learning-journey');
    const reply = lesson.getByRole('status');
    const next = lesson.getByTestId('lesson-next');

    await expect(page.getByText(/blend|duotone/i)).toHaveCount(0);
    const treat = lesson.getByRole('group', { name: 'Give all three photos' });
    await treat.getByRole('button', { name: 'The same black and white' }).click();
    await expect(lesson.getByText(/grey and lifeless/)).toBeVisible();
    await treat.getByRole('button', { name: 'Nothing' }).click();
    await expect(lesson.getByText(/three stories, not one/)).toBeVisible();
    await expect(next).toHaveCount(0);
    await treat.getByRole('button', { name: 'Two inks: black and yellow' }).click();
    await expect(reply).toContainText('one story');
    await next.click();

    const mix = lesson.getByRole('group', { name: 'Lay the yellow over each photo by' });
    await mix.getByRole('button', { name: 'Painting over it' }).click();
    await expect(lesson.getByText(/Flat yellow paint/)).toBeVisible();
    await mix.getByRole('button', { name: 'Screen: lightening' }).click();
    await expect(lesson.getByText(/photos wash out/)).toBeVisible();
    await mix.getByRole('button', { name: 'Multiply: like ink' }).click();
    await expect(reply).toContainText('black stays black');
    await next.click();

    await lesson.getByRole('button', { name: 'When pictures from many sources should look like one set' }).click();
    await expect(reply).toContainText('ties a mixed bag');
    await next.click();

    await expect(lesson.getByRole('heading', { level: 1 })).toHaveText('Those are blend modes and duotone.');
  });

  test('Discover teaches today’s word as a lesson when it has one, on a warm white page, and files only on request', async ({ page }) => {
    await signUp(page, 'Curious');
    const { concept } = await currentDiscovery(page);
    await page.goto('/discover');
    const lesson = page.getByTestId('learning-journey');
    await expect(lesson).toHaveAttribute('data-concept-slug', concept.slug);
    const wall = await page.locator('#main-content').evaluate((el) => getComputedStyle(el.parentElement!).backgroundColor);
    expect(wall).toBe('rgb(247, 247, 242)');

    // Jumping through the steps saves nothing; the answer does
    await stepRail(lesson).getByRole('button', { name: /Save$/ }).click();
    expect((await currentDiscovery(page)).concept.id).toBe(concept.id);
    await lesson.getByTestId('btn-learned-it').click();
    await expect(page.getByText(/is now in your vocabulary, learned here/)).toBeVisible();
    expect((await currentDiscovery(page)).concept.id).not.toBe(concept.id);
  });

  test('The lexicon reads A–Z with letter sections and a working thumb index', async ({ page }) => {
    await signUp(page, 'Lexicographer');
    const titles: string[] = [];
    for (let i = 0; i < 6; i++) titles.push((await acknowledgeCurrent(page, i % 2 ? 'already_known' : 'learned')).title);

    await page.goto('/inventory');
    const headwords = page.locator('li > button[aria-expanded] > span:first-child > span:first-child');
    await expect(headwords).toHaveCount(6);
    const shown = await headwords.allTextContents();
    expect(shown).toEqual([...titles].sort((a, b) => a.localeCompare(b)));

    const lastLetter = shown[shown.length - 1]!.charAt(0).toUpperCase();
    await page.getByRole('navigation', { name: 'Jump to letter' }).getByRole('button', { name: `Jump to ${lastLetter}` }).click();
    await expect(page.getByRole('heading', { name: lastLetter, exact: true })).toBeInViewport();

    // Newest-first turns letters into month sections
    await page.getByLabel('Sort inventory').selectOption('recent');
    await expect(page).toHaveURL(/sort=recent/);
    await expect(page.getByRole('navigation', { name: 'Jump to letter' })).toHaveCount(0);
  });

  test('Calendar says when a month fails to load and recovers on retry', async ({ page }) => {
    await signUp(page, 'Almanac');
    await acknowledgeCurrent(page, 'learned');
    await page.route('**/api/calendar**', (route) => route.abort());
    await page.goto('/calendar');
    await expect(page.getByRole('alert')).toContainText('Try again');
    await page.unroute('**/api/calendar**');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.getByTestId('calendar-day-detail')).toContainText('1 recorded');
  });

  test('The landing names its 3D parts as you scroll, and is a flat page under reduced motion', async ({ page }) => {
    const drawErrors: string[] = [];
    page.on('console', (msg) => /GL_INVALID|INVALID_OPERATION/.test(msg.text()) && drawErrors.push(msg.text()));
    await page.goto('/');
    await expect(page.locator('main canvas')).toHaveCount(1);
    const counter = page.getByText(/^\d+ of 11 named$/);
    await expect(counter).toHaveText('0 of 11 named');
    // Each object is labelled with a real concept title from the catalogue
    await expect(page.locator('#naming-title ~ ul li', { hasText: 'Modal Dialog' })).toHaveCount(1);

    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2.4));
    await expect(counter).not.toHaveText('0 of 11 named', { timeout: 8000 });
    await expect(page.getByRole('heading', { name: /words in four families/ })).toBeAttached();
    // Every named object found its concept in the catalogue
    await expect(page.locator('main [aria-hidden="true"] span.bg-\\[\\#F5E642\\].font-display')).toHaveCount(11);

    // Pictures of the token scenes, and no draw call the browser refused (it drops the tokens without failing the page)
    for (const title of ['families-title', 'day-title', 'finale-title']) {
      await page.evaluate((id) => {
        const section = document.getElementById(id)!.closest('section')!;
        window.scrollTo(0, section.getBoundingClientRect().top + scrollY + innerHeight * 0.1);
      }, title);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `screenshots/landing-${title}.png` });
    }
    expect(drawErrors).toEqual([]);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByText(/of 11 named/)).toHaveCount(0);
    const meter = page.getByRole('img', { name: /A meter of all \d+ concepts/ });
    await expect(meter).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await meter.evaluate((el) => el.scrollWidth - el.clientWidth), 'the meter fits a phone').toBeLessThanOrEqual(0);
    await meter.scrollIntoViewIfNeeded();
    await page.screenshot({ path: 'screenshots/landing-meter-phone.png' });
    await expect(page.locator('dt', { hasText: 'UI Components' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Walk the exhibition' }).first()).toHaveAttribute('href', '/explore');
  });

  test('On a short phone the landing 3D stage never runs under the text', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await expect(page.locator('main canvas')).toHaveCount(1);
    await page.addStyleTag({ content: '[data-stage-clear] { visibility: hidden !important; }' });

    // Photographs where the visible text sits, with the text hidden, and counts pixels that are not plain ground.
    const offGround = async (section: number, ground: [number, number, number]) => {
      const box = await page.evaluate((i) => {
        const els = [...document.querySelectorAll('main section')[i]!.querySelectorAll('[data-stage-clear]')];
        const rects = els.map((e) => e.getBoundingClientRect());
        const top = Math.max(0, Math.min(...rects.map((r) => r.top)));
        const bottom = Math.min(innerHeight, Math.max(...rects.map((r) => r.bottom)));
        return { x: 0, y: top, width: innerWidth, height: bottom - top };
      }, section);
      if (box.height < 8) return 0;
      const png = (await page.screenshot({ clip: box })).toString('base64');
      return page.evaluate(
        async ({ png, ground }) => {
          const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
          const img = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
          ctx.drawImage(img, 0, 0);
          const d = ctx.getImageData(0, 0, img.width, img.height).data;
          let n = 0;
          for (let i = 0; i < d.length; i += 4) {
            if (Math.abs(d[i]! - ground[0]) + Math.abs(d[i + 1]! - ground[1]) + Math.abs(d[i + 2]! - ground[2]) > 24) n++;
          }
          return n;
        },
        { png, ground }
      );
    };
    const paper: [number, number, number] = [0xf7, 0xf7, 0xf2];
    const ink: [number, number, number] = [0x10, 0x10, 0x10];

    await expect.poll(() => offGround(0, paper), { timeout: 10000 }).toBe(0);
    const finaleTop = await page.evaluate(() => document.getElementById('finale-title')!.closest('section')!.getBoundingClientRect().top + scrollY);
    // Mid-scroll, while the closing text rises through the stage, and once it has settled
    for (const lead of [0.5, 0]) {
      await page.evaluate(([top, k]) => window.scrollTo(0, top - innerHeight * k), [finaleTop, lead] as const);
      await expect.poll(() => offGround(4, ink), { timeout: 10000 }).toBe(0);
    }
  });

  test('Moving between worlds plays a title card that never blocks the page, and skips it under reduced motion', async ({ page }) => {
    await signUp(page, 'Voyager');
    await page.goto('/discover');
    const today = page.getByTestId('discovery-concept-title').or(page.getByTestId('learning-journey'));
    await expect(today).toBeVisible();

    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Explore' }).click();
    const card = page.getByTestId('world-transition');
    await expect(card).toContainText('The night gallery');
    // Clicks reach the new page while the tiles are still turning
    await page.getByTestId('explore-wing-ui-components').click();
    await expect(page).toHaveURL(/domain=ui-components/);
    await expect(card).toHaveCount(0, { timeout: 3000 });

    // The reduced-motion preference is read when the app loads
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/discover');
    await expect(today).toBeVisible();
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Calendar' }).click();
    await expect(page.getByTestId('calendar-day-detail')).toBeVisible();
    await expect(card).toHaveCount(0);
  });

  test('Redesigned pages have no horizontal overflow on a phone', async ({ page }) => {
    await signUp(page, 'Pocket');
    await acknowledgeCurrent(page, 'learned');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/discover', '/explore', '/inventory', '/calendar', '/insights', '/concept/dropdown-menu', '/concept/sidebar-navigation']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });
});
