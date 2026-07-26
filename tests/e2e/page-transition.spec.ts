import { expect, test } from '@playwright/test';

test('runs exit, curtain, and entry states while preserving the global interaction shell', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => {
    const shell = document.querySelector('[data-page-transition]');
    (window as Window & { __transitionShell?: Element | null }).__transitionShell = shell;
  });

  await page.getByRole('link', { name: '博客', exact: true }).click();
  await expect(page).toHaveURL(/\/PonyLab\/blog\/$/);
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.pageTransitionState)).toBe('idle');

  expect(
    await page.evaluate(
      () =>
        (window as Window & { __transitionShell?: Element | null }).__transitionShell ===
        document.querySelector('[data-page-transition]'),
    ),
  ).toBe(true);
  await expect(page.locator('[data-page-transition]')).toHaveAttribute(
    'data-transition-sequence',
    /leaving,covered,entering,idle$/,
  );
  await expect(page.locator('[data-music-audio]')).toHaveCount(1);
});

test.describe('reduced page motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('removes curtain motion and still completes client-side navigation', async ({ page }) => {
    await page.goto('./');
    const curtain = page.locator('[data-transition-curtain="pink"]');
    await expect(curtain).toHaveCSS('transition-duration', '0s');

    await page.getByRole('link', { name: '项目', exact: true }).click();
    await expect(page).toHaveURL(/\/PonyLab\/projects\/$/);
    await expect(page.locator('[data-project-explorer]')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.pageTransitionState)).toBe('idle');
  });
});
