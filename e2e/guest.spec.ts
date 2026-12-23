import { expect, test, type Page } from '@playwright/test';

const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('speakui_guest_v1') ?? 'null') as { currentSlug: string } | null);

/** Opens Discover without an account and marks today's concept learned; returns its title. */
async function learnToday(page: Page): Promise<string> {
  await page.goto('/discover');
  await expect(page).toHaveURL(/\/discover/);
  const lesson = page.getByTestId('learning-journey');
  await expect(page.getByTestId('discovery-concept-title').or(lesson)).toBeVisible();
  const slug = (await saved(page))!.currentSlug;
  const { concept } = (await (await page.request.get(`/api/concepts/${slug}`)).json()) as { concept: { title: string } };

  // A refresh never swaps an unanswered concept
  await page.reload();
  await expect(page.getByTestId('discovery-concept-title').or(lesson)).toBeVisible();
  expect((await saved(page))!.currentSlug).toBe(slug);

  if (await lesson.count()) {
    await lesson.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();
  }
  await page.getByTestId('btn-learned-it').click();
  await expect(page.getByText(/is now in your vocabulary, learned here/)).toBeVisible();
  return concept.title;
}

test.describe('Learning without an account', () => {
  test('A visitor learns today’s concept, and finds it after a refresh', async ({ page }) => {
    const title = await learnToday(page);
    await page.reload();
    await page.goto('/inventory');
    await expect(page.getByRole('heading', { name: 'Your Design Memory' })).toBeVisible();
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();

    await page.goto('/calendar');
    await expect(page.getByTestId('calendar-day-detail')).toContainText(title);
    await page.goto('/insights');
    await expect(page.getByRole('heading', { name: 'Learning Insights' })).toBeVisible();
    await expect(page.getByText(title).first()).toBeVisible();

    await page.goto('/settings');
    await expect(page.getByText(/kept in this browser/)).toBeVisible();
    await expect(page.getByLabel('Current password')).toHaveCount(0);
  });

  test('Creating an account takes the progress along', async ({ page }) => {
    const title = await learnToday(page);
    await page.goto('/register');
    const skipIntro = page.getByRole('button', { name: 'Skip intro' });
    if (await skipIntro.isVisible()) await skipIntro.click();
    await page.getByLabel('Display name').fill('Guest Turned Member');
    await page.getByLabel('Email address').fill(`guest.${Date.now()}@example.com`);
    await page.getByLabel('Password (minimum 8 characters)').fill('DesignCraft2026!');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(/\/onboarding/);

    // This browser's copy goes only once the account holds everything
    await expect.poll(() => saved(page)).toBeNull();
    const inventory = (await (await page.request.get('/api/inventory')).json()) as { items: Array<{ title: string }> };
    expect(inventory.items.map((i) => i.title)).toEqual([title]);
  });
});
