import { expect, test } from '@playwright/test';

const routes = [
  { path: './', mode: 'home-stage-3' },
  { path: './blog/', mode: 'blog' },
  { path: './projects/', mode: 'projects' },
  { path: './about/', mode: 'about' },
] as const;

test('mounts one viewport canvas without horizontal overflow on every ambient page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of routes) {
    await page.goto(route.path);
    await expect(page.locator('[data-ambient-backdrop]')).toHaveAttribute('data-ambient-mode', route.mode);
    await expect(page.locator('[data-ambient-canvas]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
});

test('renders a static scene when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./projects/');

  await expect(page.locator('[data-ambient-backdrop]')).toHaveAttribute('data-ambient-render-state', 'static');
  await expect(page.locator('[data-ambient-canvas]')).toHaveCount(1);
});

test('cleans up the old canvas during ClientRouter navigation', async ({ page }) => {
  await page.goto('./about/');
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '项目', exact: true }).click();

  await expect(page).toHaveURL(/\/PonyLab\/projects\/$/);
  await expect(page.locator('[data-ambient-backdrop]')).toHaveAttribute('data-ambient-mode', 'projects');
  await expect(page.locator('[data-ambient-canvas]')).toHaveCount(1);
});
