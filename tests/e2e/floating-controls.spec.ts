import { expect, test } from '@playwright/test';

const articlePath = './blog/astro/ponylab-content-foundation/';

function boxesOverlap(
  left: { x: number; y: number; width: number; height: number },
  right: { x: number; y: number; width: number; height: number },
): boolean {
  return !(
    left.x + left.width <= right.x ||
    right.x + right.width <= left.x ||
    left.y + left.height <= right.y ||
    right.y + right.height <= left.y
  );
}

test('uses one auxiliary right-side progress control without replacing native scrolling', async ({ page }) => {
  await page.goto(articlePath);
  const control = page.locator('[data-scroll-progress-control]');
  await expect(control).toBeVisible();
  expect(
    await page.evaluate(() => getComputedStyle(document.documentElement).overflowY),
  ).not.toBe('hidden');

  await control.getByRole('button', { name: '跳到页面底部' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  await expect
    .poll(async () =>
      Number(await control.locator('[data-scroll-progress]').getAttribute('aria-valuenow')),
    )
    .toBeGreaterThan(80);
});

test('hides the auxiliary control on a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto(articlePath);
  await expect(page.locator('[data-scroll-progress-control]')).toBeHidden();
});

test('returns to the top and honors reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(articlePath);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const button = page.getByRole('button', { name: '返回页面顶部' });
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

for (const width of [320, 390, 768, 1440]) {
  test(`${width}px keeps the music entry and floating controls inside the viewport without overlap`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
    await page.goto(articlePath);

    const player = page.locator('[data-music-player]');
    const toggle = page.locator('[data-music-toggle]');
    await expect(toggle).toBeVisible();
    await toggle.focus();
    if (width >= 768) {
      await expect.poll(async () => (await player.boundingBox())?.x ?? -1).toBeGreaterThanOrEqual(0);
    }
    const toggleBox = await toggle.boundingBox();
    expect(toggleBox).not.toBeNull();
    expect(toggleBox!.width).toBeGreaterThanOrEqual(44);
    expect(toggleBox!.height).toBeGreaterThanOrEqual(44);
    expect(toggleBox!.x).toBeGreaterThanOrEqual(0);
    expect(toggleBox!.x + toggleBox!.width).toBeLessThanOrEqual(width);

    await toggle.click();
    await expect(player).toHaveAttribute('data-expanded', 'true');
    const panelBox = await page.locator('#global-music-panel').boundingBox();
    expect(panelBox).not.toBeNull();
    expect(panelBox!.x).toBeGreaterThanOrEqual(0);
    expect(panelBox!.x + panelBox!.width).toBeLessThanOrEqual(width);
    for (const button of await page.locator('#global-music-panel button').all()) {
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    }
    await page.locator('[data-music-close]').click();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const backToTop = page.getByRole('button', { name: '返回页面顶部' });
    const progress = page.locator('[data-scroll-progress-control]');
    const [playerBox, footerTextBox] = await Promise.all([
      player.boundingBox(),
      page.locator('.site-footer p').first().boundingBox(),
    ]);
    expect(playerBox).not.toBeNull();
    expect(footerTextBox).not.toBeNull();
    expect(boxesOverlap(playerBox!, footerTextBox!)).toBe(false);

    if (width >= 1024) {
      await expect(progress).toBeVisible();
      await expect(backToTop).toBeHidden();
      const progressBox = await progress.boundingBox();
      expect(progressBox).not.toBeNull();
      expect(boxesOverlap(playerBox!, progressBox!)).toBe(false);
    } else {
      await expect(progress).toBeHidden();
      await expect(backToTop).toBeVisible();
      const backBox = await backToTop.boundingBox();
      expect(backBox).not.toBeNull();
      expect(boxesOverlap(playerBox!, backBox!)).toBe(false);
    }

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}
