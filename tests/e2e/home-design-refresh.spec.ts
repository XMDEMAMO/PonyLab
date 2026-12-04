import { expect, test, type Page } from '@playwright/test';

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

test('restores the original two-line PonyLab title treatment', async ({ page }) => {
  await page.goto('./');

  const title = page.getByRole('heading', { level: 1, name: 'PonyLab' });

  await expect(title).toBeVisible();
  await expect(title.locator(':scope > span')).toHaveCount(2);
  await expect(title.locator(':scope > span').nth(0)).toHaveText('Pony');
  await expect(title.locator(':scope > span').nth(1)).toHaveText('Lab.');
  await expect(page.locator('[data-home-title-theme]')).toHaveCount(0);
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
    ['文章', '/blog/'],
    ['项目', '/projects/'],
    ['关于', '/about/'],
  ] as const) {
    await expect(entries.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', href);
  }
});

test('keeps each outlined year digit separated on one line', async ({ page }) => {
  await page.goto('./');

  const year = page.locator('[data-latest-year]');
  const digits = year.locator('[data-latest-year-digit]');

  await expect(digits).toHaveCount(4);
  await expect(year).toHaveCSS('white-space', 'nowrap');
  expect(await digits.allTextContents()).toEqual(['2', '0', '2', '6']);

  const boxes = await digits.evaluateAll((nodes) => nodes.map((node) => {
    const box = node.getBoundingClientRect();
    return { left: box.left, top: box.top };
  }));

  expect(Math.max(...boxes.map(({ top }) => top)) - Math.min(...boxes.map(({ top }) => top))).toBeLessThan(1);
  expect(boxes.every((box, index) => index === 0 || box.left > boxes[index - 1]!.left)).toBe(true);
});

for (const viewport of [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 375, height: 720 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
]) {
  for (const theme of ['light', 'dark']) {
    test(`${viewport.width}x${viewport.height} ${theme} keeps the profile avatar above readable content`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript((mode) => localStorage.setItem('ponylab-theme-mode', mode), theme);
      await page.goto('./');

      const scene = page.locator('[data-home-scroll-scene]');
      const enhanced = viewport.height > 704;
      await expect(scene).toHaveAttribute('data-home-scroll-mode', enhanced ? 'enhanced' : 'natural');

      const assertProfileLayout = async () => {
        await expect(page.locator('[data-profile-card]')).toHaveAttribute('data-profile-typing-state', 'complete');
        const layout = await page.locator('[data-profile-card]').evaluate((card) => {
          const avatar = card.querySelector<HTMLElement>('[data-profile-avatar]')!;
          const terminal = card.querySelector<HTMLElement>('[data-profile-terminal]')!;
          const avatarBox = avatar.getBoundingClientRect();
          const terminalBox = terminal.getBoundingClientRect();
          const player = document.querySelector('[data-music-player]')!.getBoundingClientRect();
          const content = [...card.querySelectorAll<HTMLElement>(
            '.profile-card__name, .profile-card__bio, .profile-card__status, .profile-card__action',
          )].map((element) => element.getBoundingClientRect());

          return {
            avatarBottom: avatarBox.bottom,
            avatarWidth: avatarBox.width,
            avatarLayoutWidth: avatar.offsetWidth,
            terminalTop: terminalBox.top,
            terminalBottom: terminalBox.bottom,
            playerTop: player.top,
            insideTerminal: content.every((box) =>
              box.left >= terminalBox.left && box.right <= terminalBox.right + 1 &&
              box.top >= terminalBox.top && box.bottom <= terminalBox.bottom,
            ),
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });

        expect(layout.avatarBottom).toBeLessThan(layout.terminalTop);
        expect(layout.avatarWidth).toBeCloseTo(layout.avatarLayoutWidth, 1);
        expect(layout.insideTerminal).toBe(true);
        expect(layout.overflow).toBeLessThanOrEqual(1);
        if (enhanced) expect(layout.terminalBottom).toBeLessThan(layout.playerTop);
      };

      if (enhanced) {
        await scrollHomeSceneTo(page, 0.48);
        await expect(scene).toHaveAttribute('data-home-motion-state', 'profile');
        await assertProfileLayout();
        await scrollHomeSceneTo(page, 0.86);
        await expect(scene).toHaveAttribute('data-home-motion-state', 'content');
        await scrollHomeSceneTo(page, 0.48);
        await expect(scene).toHaveAttribute('data-home-motion-state', 'profile');
      } else {
        await page.locator('[data-profile-card]').scrollIntoViewIfNeeded();
      }
      await assertProfileLayout();
    });
  }
}
