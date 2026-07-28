import { expect, test, type Page } from '@playwright/test';
import { installClipboardMock } from './helpers/clipboard';

async function navigate(page: Page, label: string): Promise<void> {
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: label, exact: true })
    .click();
}

async function registrySize(page: Page): Promise<number> {
  return page.evaluate(() => {
    const runtime = window as Window & {
      __ponylabLifecycleRegistry?: Map<string, unknown>;
    };
    return runtime.__ponylabLifecycleRegistry?.size ?? 0;
  });
}

async function selectFirstProjectCategory(page: Page): Promise<number> {
  const button = page
    .locator('[data-project-filter-value]:not([data-project-filter-value="all"])')
    .first();
  const category = await button.getAttribute('data-project-filter-value');
  expect(category).not.toBeNull();
  const expectedCount = await page
    .locator(`[data-project-card][data-project-category="${category}"]`)
    .count();

  await button.click();
  return expectedCount;
}

test('reinitializes page interactions exactly once across repeated ClientRouter navigation', async ({
  page,
}) => {
  await installClipboardMock(page);
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('./');
  await expect(page.locator('[data-home-scroll-scene]')).toHaveAttribute(
    'data-home-scroll-mode',
    /enhanced|natural/,
  );
  await expect(page.locator('[data-terminal-typing-root]')).toHaveAttribute(
    'data-terminal-enhanced',
    'true',
  );

  await navigate(page, '博客');
  await page.locator('[data-search-input]').fill('内容集合');
  await page.locator('[data-search-form]').press('Enter');
  await expect(page.locator('[data-blog-post]:visible')).toHaveCount(1);

  await page.locator('[data-blog-post] .archive-post').click();
  await expect(page).toHaveURL(/\/PonyLab\/blog\/astro\/ponylab-content-foundation\/$/);
  await expect(page.locator('.article-toc--desktop')).toBeVisible();
  const copyButton = page.locator('.code-copy-button').first();
  await copyButton.click();
  await expect(copyButton).toHaveText('已复制');

  await navigate(page, '项目');
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(
    await selectFirstProjectCategory(page),
  );

  await navigate(page, '关于');
  await expect(page.locator('[data-hobby-card]')).toHaveCount(12);

  await navigate(page, '首页');
  await expect(page.locator('[data-terminal-typing-root]')).toHaveAttribute(
    'data-terminal-enhanced',
    'true',
  );
  const stableRegistrySize = await registrySize(page);

  await navigate(page, '博客');
  await expect(page.locator('[data-search-input]')).toBeEditable();
  await navigate(page, '项目');
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(
    await selectFirstProjectCategory(page),
  );
  await navigate(page, '首页');

  expect(await registrySize(page)).toBe(stableRegistrySize);
  await expect(page.locator('audio')).toHaveCount(1);
  expect(consoleErrors).toEqual([]);
});

test('keeps the persisted mobile navigation usable across route swaps', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('./');
  const trigger = page.getByRole('button', { name: '打开导航菜单' });

  for (const route of ['博客', '项目', '关于', '首页']) {
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: '移动导航' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('link', { name: route, exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeVisible();
  }

  expect(consoleErrors).toEqual([]);
});
