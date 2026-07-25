import { expect, test, type Page } from '@playwright/test';

async function setTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  await page.addInitScript((selectedTheme) => {
    localStorage.setItem('ponylab-theme', selectedTheme);
  }, theme);
}

async function scrollHomeSceneTo(page: Page, progress: number): Promise<void> {
  await page.locator('[data-home-scroll-scene]').evaluate((root, targetProgress) => {
    const sticky = root.querySelector<HTMLElement>('[data-home-scroll-visual]');
    if (!sticky) throw new Error('Missing home scroll visual');

    const rootBox = root.getBoundingClientRect();
    const stickyBox = sticky.getBoundingClientRect();
    const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
    const documentTop = window.scrollY + rootBox.top;
    const travel = rootBox.height - stickyBox.height;

    window.scrollTo(0, documentTop - stickyTop + (travel * targetProgress));
  }, progress);

  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
}

test('uses an accessible two-theme solid-gradient wordmark', async ({ page }) => {
  await setTheme(page, 'light');
  await page.goto('./');

  const wordmark = page.getByRole('img', { name: 'PonyLab' });
  const light = page.locator('[data-home-title-theme="light"]');
  const dark = page.locator('[data-home-title-theme="dark"]');

  await expect(wordmark).toHaveCount(1);
  await expect(light).toHaveCount(1);
  await expect(dark).toHaveCount(1);
  await expect(light).toHaveCSS('opacity', '1');
  await expect(dark).toHaveCSS('opacity', '0');

  await page.getByRole('button', { name: /主题：浅色/ }).click();
  await expect(light).toHaveCSS('opacity', '0');
  await expect(dark).toHaveCSS('opacity', '1');
});

test('keeps the profile visible while the compact third stage enters', async ({ page }) => {
  await page.goto('./');
  await scrollHomeSceneTo(page, 0.86);

  const cardOpacity = await page.locator('[data-profile-terminal]').evaluate(
    (element) => Number(getComputedStyle(element).opacity),
  );

  expect(cardOpacity).toBeGreaterThan(0.2);
  await expect(page.getByRole('heading', { level: 2, name: '最近更新' })).toBeInViewport();
  await expect(page.locator('.latest-posts img')).toHaveCount(0);
  await expect(page.locator('.site-stats')).toHaveCount(0);
});

test('renders content-driven latest posts and the three page entries', async ({ page }) => {
  await page.goto('./');

  await expect(page.locator('[data-latest-year]')).toHaveText('2026');
  await expect(page.getByRole('link', { name: /PonyLab 内容层搭建记录/ })).toBeVisible();
  const entries = page.locator('[data-home-page-links]');

  for (const [name, href] of [
    ['文章', '/PonyLab/blog/'],
    ['项目', '/PonyLab/projects/'],
    ['关于', '/PonyLab/about/'],
  ] as const) {
    await expect(entries.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', href);
  }
});
