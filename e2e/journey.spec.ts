import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const SHOTS_DIR = path.resolve(process.cwd(), 'screenshots');

async function todayConcept(page: Page) {
  const res = await page.request.get('/api/discovery/current?timezone=UTC');
  return ((await res.json()) as { concept: { slug: string; title: string } }).concept;
}

// Answers today's word in whichever view shows it; a lesson keeps "Learned it" on its last step.
async function answerToday(page: Page, action: 'learned' | 'already_known') {
  const lesson = page.getByTestId('learning-journey');
  if (action === 'learned' && (await lesson.count())) {
    await lesson.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();
  }
  await page.getByTestId(action === 'learned' ? 'btn-learned-it' : 'btn-already-knew').click();
}

test.beforeAll(() => {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
});

test.describe('SpeakUI — Complete Product E2E, Visual, Responsive & Accessibility Verification', () => {
  test('Full SpeakUI journey, Auth Studio shift, playground interactions, onboarding guard, inventory, calendar, insights & responsive checks', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Landing page — SpeakUI copy, Warm White default theme, keyboard skip link & 4 interactive specimen tabs
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /YOU SEE IT\.\s*NOW LEARN WHAT IT[’']S CALLED\./i })
    ).toBeVisible();

    const defaultTheme = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme')
    );
    expect(defaultTheme).toBe('light');

    // Keyboard Skip-to-content link (Accessibility)
    await page.keyboard.press('Tab');
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
    expect(focusedText).toContain('Skip to main content');

    // Both ways in from the landing work without an account
    await expect(page.getByRole('link', { name: 'Start discovering' }).first()).toHaveAttribute('href', '/discover');
    await expect(page.getByRole('link', { name: 'Walk the exhibition' }).first()).toHaveAttribute('href', '/explore');

    await page.screenshot({ path: path.join(SHOTS_DIR, '01-landing-1440.png'), fullPage: false });

    // 2. Public concept & Playground Accessibility/Reset/Outside-click checks.
    // Dropdown Menu is taught by a lesson; its full playground opens as free play from the lesson's last step.
    await page.goto('/concept/dropdown-menu');
    const dropdownLesson = page.getByTestId('learning-journey');
    await dropdownLesson.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();
    await dropdownLesson.getByTestId('lesson-free-play').click();
    const lab = page.getByTestId('focus-lab');
    const labTitle = lab.getByRole('heading', { name: 'Dropdown Menu' });
    await expect(labTitle).toBeVisible();

    const playground = lab.getByTestId('concept-playground');
    await expect(playground).toBeVisible();

    // WAI-ARIA roving tabIndex check on variation tabs (Audit B.8)
    const firstVarTab = playground.getByRole('tab').first();
    const secondVarTab = playground.getByRole('tab').nth(1);
    await expect(firstVarTab).toHaveAttribute('tabindex', '0');
    await expect(secondVarTab).toHaveAttribute('tabindex', '-1');

    await page.getByRole('tab', { name: /Searchable Dropdown/i }).click();
    await expect(page.getByLabel('Filter dropdown options')).toBeVisible();

    // Outside-click dismissal on Dropdown (Audit B.2)
    await labTitle.click();
    await expect(page.getByLabel('Filter dropdown options')).toBeHidden();

    await page.screenshot({ path: path.join(SHOTS_DIR, '02-concept-playground-1440.png') });

    // Modal focus trap & Reset remount check (Audit B.1 & B.3), in the modal lesson's free play.
    // The full-screen lab is a dialog too, so everything is scoped to the specimen inside it.
    await page.goto('/concept/modal-dialog');
    const modalLesson = page.getByTestId('learning-journey');
    await modalLesson.getByRole('navigation', { name: 'Lesson steps' }).getByRole('button', { name: /Save$/ }).click();
    await modalLesson.getByTestId('lesson-free-play').click();
    const specimen = page.getByTestId('focus-lab').getByTestId('concept-playground');
    const specimenDialog = specimen.getByRole('dialog');
    await expect(specimenDialog).toBeVisible();
    await specimenDialog.getByRole('button').first().focus();
    await page.keyboard.press('Tab');
    const focusInsideDialog = await page.evaluate(
      () => Boolean(document.activeElement?.closest('[data-specimen-stage] [role="dialog"]'))
    );
    expect(focusInsideDialog).toBe(true);

    // Close modal (Escape belongs to the specimen, so the lab stays open), then Reset -> remounts the open dialog
    await page.keyboard.press('Escape');
    await expect(specimenDialog).toBeHidden();
    await expect(page.getByTestId('focus-lab')).toBeVisible();
    await specimen.getByTestId('playground-reset-btn').click();
    await expect(specimenDialog).toBeVisible();

    // 3. Auth Studio — Skippable intro, Sign-Up <-> Sign-In spatial shift, Password Show/Hide toggle (Audit A.5)
    await page.goto('/register');
    const skipIntroBtn = page.getByRole('button', { name: 'Skip intro' });
    if (await skipIntroBtn.isVisible()) {
      await skipIntroBtn.click();
    }

    await expect(page.getByRole('heading', { name: 'Create your studio pass' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();

    const uniqueEmail = `elena.${Date.now()}@example.com`;
    await page.getByLabel('Display name').fill('Elena Vance');
    await page.getByLabel('Email address').fill(uniqueEmail);

    // Trigger Sign-Up -> Sign-In spatial transformation & verify typed email persists without remount
    await page.getByTestId('auth-mode-switch').click();
    await expect(page.getByRole('heading', { name: 'Sign in to SpeakUI' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();
    await expect(page.getByLabel('Email address')).toHaveValue(uniqueEmail);

    // Switch back to Sign-Up and verify both display name and email persisted in reverse
    await page.getByTestId('auth-mode-switch').click();
    await expect(page.getByRole('heading', { name: 'Create your studio pass' })).toBeVisible();
    await expect(page.getByLabel('Display name')).toHaveValue('Elena Vance');
    await expect(page.getByLabel('Email address')).toHaveValue(uniqueEmail);
    await page.waitForTimeout(420);
    await page.screenshot({ path: path.join(SHOTS_DIR, '03-auth-studio-1440.png') });

    await page.getByLabel('Password (minimum 8 characters)').fill('DesignCraft2026!');
    await page.getByRole('button', { name: 'Create account' }).click();

    // 4. Onboarding Guard (Audit A.7) & Onboarding Completion
    await expect(page).toHaveURL(/\/onboarding/);
    await page.goto('/discover');
    await expect(page).toHaveURL(/\/onboarding/);

    await page.getByRole('button', { name: /Frontend \/ Full-Stack Dev/i }).click();
    await page.getByRole('button', { name: 'UI Components' }).click();
    await page.getByRole('button', { name: 'Enter Discovery' }).click();

    // 5. Discovery Spread + Refresh Persistence
    await expect(page).toHaveURL(/\/discover/);
    // Today's word shows as a lesson (its name hidden until the Name step) or in the previous view
    const today = page.getByTestId('discovery-concept-title').or(page.getByTestId('learning-journey'));
    await expect(today).toBeVisible();
    const first = await todayConcept(page);
    const firstTitle = first.title;

    await page.reload();
    await expect(today).toBeVisible();
    expect((await todayConcept(page)).slug).toBe(first.slug);
    await page.waitForTimeout(420);
    await page.screenshot({ path: path.join(SHOTS_DIR, '04-discovery-home-1440.png') });

    // 6. Click "Learned it" -> verify next concept appears
    await answerToday(page, 'learned');
    await expect(page.getByText(/is now in your vocabulary, learned here/)).toBeVisible();
    const second = await todayConcept(page);
    const secondTitle = second.title;
    expect(second.slug).not.toBe(first.slug);

    // 7. Click "Already knew it" on second concept
    await expect(today).toBeVisible();
    await answerToday(page, 'already_known');
    await expect(page.getByText(/is now in your vocabulary, as a word you already knew/)).toBeVisible();
    expect((await todayConcept(page)).slug).not.toBe(second.slug);

    // 8. Verify Inventory ("Your Design Memory") & Status Distinction
    await page.goto('/inventory');
    await expect(page.getByRole('heading', { name: 'Your Design Memory' })).toBeVisible();
    await expect(page.getByText(firstTitle, { exact: true })).toBeVisible();
    await expect(page.getByText(secondTitle, { exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '05-inventory-1440.png') });

    await page.getByRole('button', { name: 'Learned', exact: true }).click();
    await expect(page).toHaveURL(/status=learned/);
    await expect(page.getByText(firstTitle, { exact: true })).toBeVisible();

    // 9. Open the register drawer, reopen the lab from it, verify Browser Back preserves URL filter, and verify duplicate bottom action bar is suppressed (Audit A.8)
    await page.getByText(firstTitle, { exact: true }).first().click();
    await page.getByRole('link', { name: 'Reopen in the lab' }).click();
    await expect(page).toHaveURL(/\/inventory\//);
    await expect(page.getByTestId('inventory-provenance-banner')).toBeVisible();
    await expect(page.getByText(/Add .* to your design memory/i)).toHaveCount(0);

    await page.goBack();
    await expect(page).toHaveURL(/\/inventory\?status=learned/);
    await page.getByRole('button', { name: 'All statuses' }).click();

    // 10. Verify Calendar ("Activity Journal") shows both concepts on today's date
    await page.goto('/calendar');
    await expect(page.getByRole('heading', { name: 'Activity Journal' })).toBeVisible();
    const detailPanel = page.getByTestId('calendar-day-detail');
    await expect(detailPanel).toContainText('2 recorded');
    await expect(detailPanel).toContainText(firstTitle);
    await expect(detailPanel).toContainText(secondTitle);
    await page.screenshot({ path: path.join(SHOTS_DIR, '06-calendar-1440.png') });

    // 11. Verify /statistics redirects to /insights & "Learning Insights" renders
    await page.goto('/statistics');
    await expect(page).toHaveURL(/\/insights/);
    await expect(page.getByRole('heading', { name: 'Learning Insights' })).toBeVisible();
    await expect(page.getByText(firstTitle)).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '07-insights-1440.png') });

    // 12. Settings & Unsaved Theme Guard (Audit A.9)
    await page.goto('/settings/preferences');
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await page.getByRole('group', { name: 'Color theme' }).getByRole('button', { name: 'Dark' }).click();
    // The choice shows at once, but only as a preview
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByText('You have changes that are not saved yet.')).toBeVisible();
    // Navigate away WITHOUT saving -> document theme must remain 'light'
    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    const themeAfterUnsavedAbandon = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme')
    );
    expect(themeAfterUnsavedAbandon).toBe('light');
    await page.screenshot({ path: path.join(SHOTS_DIR, '08-settings-1440.png') });

    // 13. Responsive Breakpoint Audit (360px, 390px, 768px, 1024px, 1440px, 1920px) — Zero Horizontal Overflow
    const widths = [360, 390, 768, 1024, 1440, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/discover');
      await expect(today).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Horizontal overflow detected at ${width}px on /discover`).toBe(false);
    }

    // Mobile 390px screenshot & Compact Fixed Bottom Navigation Bar
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/discover');
    await expect(today).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '09-discovery-mobile-390.png') });

    // Performance timing check
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const perfMetrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      return {
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : 0,
      };
    });
    expect(perfMetrics.domContentLoadedMs).toBeLessThan(3500);
  });

  test('Admin Content & Playground Studio supports full Concept Editing and Playground Validation (Audit C.3)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');
    const skipIntroBtn = page.getByRole('button', { name: 'Skip intro' });
    if (await skipIntroBtn.isVisible()) {
      await skipIntroBtn.click();
    }

    await page.getByLabel('Email address').fill('admin@speakui.local');
    await page.getByLabel('Password', { exact: true }).fill('SpeakUI-Admin-2026!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/discover/);
    await page.goto('/admin');
    await expect(
      page.getByRole('heading', { name: 'Content & Playground Studio' })
    ).toBeVisible();
    await expect(page.getByText('Dropdown Menu')).toBeVisible();

    // Open Edit mode on first concept row and run live Playground Validation
    await page.getByRole('button', { name: 'Edit' }).first().click();
    await expect(page.getByRole('button', { name: 'Validate Playground' })).toBeVisible();
    await page.getByRole('button', { name: 'Validate Playground' }).click();
    await expect(page.getByText(/Playground schema valid/i)).toBeVisible();

    await page.screenshot({ path: path.join(SHOTS_DIR, '10-admin-studio-1440.png') });
  });
});
