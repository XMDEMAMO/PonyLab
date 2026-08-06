import { expect, test, type Page } from '@playwright/test';

type ThemeMode = 'light' | 'dark' | 'system';

const themeExpectations = {
  light: { resolved: 'light', color: '#E7F0F2', label: '浅色' },
  dark: { resolved: 'dark', color: '#111A21', label: '深色' },
  system: { resolved: 'dark', color: '#111A21', label: '跟随系统' },
} as const;

async function expectTheme(page: Page, mode: ThemeMode): Promise<void> {
  const expected = themeExpectations[mode];

  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', mode);
  await expect(page.locator('html')).toHaveAttribute('data-theme', expected.resolved);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    expected.color,
  );
  await expect(
    page.getByRole('button', { name: new RegExp(`主题：${expected.label}`) }),
  ).toBeVisible();
}

async function setStoredTheme(page: Page, mode: ThemeMode): Promise<void> {
  await page.addInitScript((storedMode) => {
    localStorage.setItem('ponylab-theme', storedMode);
  }, mode);
}

async function chooseTheme(page: Page, mode: ThemeMode): Promise<void> {
  const label = themeExpectations[mode].label;
  const trigger = page.locator('[data-theme-trigger]');

  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('menuitemradio', { name: label, exact: true }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
}

async function navigateByPrimaryLink(page: Page, name: string): Promise<void> {
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name, exact: true })
    .click();
  await expect(page.locator('[data-page-transition]')).toHaveAttribute(
    'data-transition-state',
    'idle',
  );
}

async function traverseHistory(
  page: Page,
  direction: 'back' | 'forward',
): Promise<void> {
  await page[direction === 'back' ? 'goBack' : 'goForward']();
  await expect(page.locator('[data-page-transition]')).toHaveAttribute(
    'data-transition-state',
    'idle',
  );
}

test.use({ colorScheme: 'dark' });

test('synchronizes a stored theme change across open tabs', async ({ context }) => {
  const firstPage = await context.newPage();
  const secondPage = await context.newPage();

  await firstPage.goto('./');
  await secondPage.goto('./blog/');
  await setStoredTheme(firstPage, 'light');
  await firstPage.reload();
  await expectTheme(secondPage, 'light');

  await chooseTheme(firstPage, 'dark');
  await expectTheme(firstPage, 'dark');
  await expectTheme(secondPage, 'dark');

  await secondPage.close();
  await firstPage.close();
});

test('resolves the system theme before interaction', async ({ page }) => {
  await page.goto('./');

  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    '#111A21',
  );
});

test('selects, stores, and restores a theme from the appearance menu', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('ponylab-theme') === null) {
      localStorage.setItem('ponylab-theme', 'light');
    }
  });
  await page.goto('./');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await chooseTheme(page, 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('ponylab-theme')))
    .toBe('dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'dark');
  await expect(page.getByRole('button', { name: /主题：深色/ })).toBeVisible();
});

test('closes the appearance menu with Escape and returns focus to its trigger', async ({ page }) => {
  await page.goto('./');
  const trigger = page.locator('[data-theme-trigger]');
  const menu = page.getByRole('menu', { name: '外观' });

  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('keeps dark mode through repeated ClientRouter navigation without a light after-swap state', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await setStoredTheme(page, 'dark');
  await page.goto('./');
  await page.evaluate(() => {
    const snapshots: string[] = [];
    (window as Window & { __ponylabThemeAfterSwap?: string[] })
      .__ponylabThemeAfterSwap = snapshots;
    document.addEventListener('astro:after-swap', () => {
      snapshots.push(
        `${document.documentElement.dataset.themeMode}/${document.documentElement.dataset.theme}`,
      );
    });
  });

  for (let cycle = 0; cycle < 3; cycle += 1) {
    await expectTheme(page, 'dark');
    await navigateByPrimaryLink(page, '博客');
    await expectTheme(page, 'dark');
    await page
      .locator(
        '[data-blog-post] .archive-post[href="/blog/astro/ponylab-content-foundation/"]',
      )
      .click();
    await expect(page).toHaveURL(/\/blog\/astro\/ponylab-content-foundation\/$/);
    await expectTheme(page, 'dark');
    await navigateByPrimaryLink(page, '项目');
    await expectTheme(page, 'dark');
    await navigateByPrimaryLink(page, '关于');
    await expectTheme(page, 'dark');
    await navigateByPrimaryLink(page, '首页');
  }

  await expectTheme(page, 'dark');
  expect(
    await page.evaluate(
      () => (window as Window & { __ponylabThemeAfterSwap?: string[] })
        .__ponylabThemeAfterSwap,
    ),
  ).not.toContain('system/light');
  expect(consoleErrors).toEqual([]);
});

test('keeps the theme through browser history and rebinds the controller after navigation', async ({
  page,
}) => {
  await setStoredTheme(page, 'light');
  await page.goto('./');
  await expectTheme(page, 'light');

  await navigateByPrimaryLink(page, '博客');
  await expectTheme(page, 'light');
  await chooseTheme(page, 'dark');
  await expectTheme(page, 'dark');

  await navigateByPrimaryLink(page, '项目');
  await expectTheme(page, 'dark');
  await chooseTheme(page, 'system');
  await expectTheme(page, 'system');

  await navigateByPrimaryLink(page, '关于');
  await expectTheme(page, 'system');
  await chooseTheme(page, 'light');
  await expectTheme(page, 'light');

  await traverseHistory(page, 'back');
  await expect(page).toHaveURL(/\/projects\/$/);
  await expectTheme(page, 'light');
  await traverseHistory(page, 'back');
  await expect(page).toHaveURL(/\/blog\/$/);
  await expectTheme(page, 'light');
  await traverseHistory(page, 'forward');
  await expect(page).toHaveURL(/\/projects\/$/);
  await expectTheme(page, 'light');
});

test('updates system mode after navigation when the OS preference changes', async ({ page }) => {
  await setStoredTheme(page, 'system');
  await page.goto('./');
  await navigateByPrimaryLink(page, '博客');
  await expectTheme(page, 'system');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    '#E7F0F2',
  );
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectTheme(page, 'system');
});
