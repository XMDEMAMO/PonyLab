import { expect, test } from '@playwright/test';

test('presents a descriptive, stateful music entry with a one-time hint', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.removeItem('ponylab-music-hint-seen'));
  await page.reload();

  const player = page.locator('[data-music-player]');
  const toggle = page.locator('[data-music-toggle]');
  const toggleBox = await toggle.boundingBox();
  expect(toggleBox).not.toBeNull();
  expect(toggleBox!.width).toBeGreaterThanOrEqual(44);
  expect(toggleBox!.height).toBeGreaterThanOrEqual(44);
  await expect(player).toHaveAttribute('data-playback-state', 'idle');
  await expect(toggle).toContainText('17');
  await expect(toggle).toContainText('椎名林檎');
  await expect(page.locator('[data-music-toggle-status]')).toHaveText('准备播放');
  await expect(player).toHaveAttribute('data-hint-active', 'true');

  await toggle.focus();
  await expect(toggle).toBeFocused();
  await expect(player).toHaveAttribute('data-hint-active', 'false');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('ponylab-music-hint-seen')))
    .toBe('true');

  await toggle.click();
  await expect(page.locator('[data-music-panel]')).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('.music-player__dock')).toBeVisible();
  await expect(page.locator('[data-music-play] [data-music-icon="play"]')).toBeVisible();
  const playButtonContrast = await page.locator('[data-music-play]').evaluate((element) => {
    const style = getComputedStyle(element);
    return { background: style.backgroundColor, foreground: style.color };
  });
  expect(playButtonContrast.foreground).not.toBe(playButtonContrast.background);
  await expect(page.locator('[data-music-title]')).toHaveText('17');
  await expect(page.locator('[data-music-artist]')).toHaveText('椎名林檎');
  await expect(page.locator('[data-music-queue] button')).toHaveCount(1);
  await expect.poll(async () => page.locator('[data-music-track-duration]').textContent()).not.toBe('--:--');
  await page.locator('[data-music-mute]').click();
  await expect(page.locator('[data-music-mute]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-music-play]').click();
  await expect(player).toHaveAttribute('data-playback-state', 'playing');
  await expect(page.locator('[data-music-toggle-status]')).toHaveText('播放中');
  await page.locator('[data-music-play]').click();
  await expect(player).toHaveAttribute('data-playback-state', 'paused');
  await expect(page.locator('[data-music-toggle-status]')).toHaveText('已暂停');

  await page.reload();
  await expect(player).toHaveAttribute('data-hint-active', 'false');
  await expect(player).toHaveAttribute('data-playback-state', 'idle');
});

test.describe('music hint with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('does not run a repeating hint animation', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem('ponylab-music-hint-seen');
    });
    await page.goto('./');

    const player = page.locator('[data-music-player]');
    const dock = page.locator('.music-player__dock');
    await expect(player).toHaveAttribute('data-hint-active', 'true');
    await expect(dock).toHaveCSS('animation-name', 'none');
  });
});

test('docks at the desktop edge and reveals itself on hover or keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => localStorage.setItem('ponylab-music-hint-seen', 'true'));
  await page.goto('./');

  const player = page.locator('[data-music-player]');
  const handle = page.locator('[data-music-expand]');
  await expect.poll(async () => (await player.boundingBox())?.x ?? 0).toBeLessThan(0);
  const tuckedBox = await player.boundingBox();
  expect(tuckedBox).not.toBeNull();
  expect(tuckedBox!.x + tuckedBox!.width).toBeGreaterThanOrEqual(44);
  expect(tuckedBox!.x + tuckedBox!.width).toBeLessThanOrEqual(64);

  await player.hover();
  await expect.poll(async () => (await player.boundingBox())?.x ?? -1).toBeGreaterThanOrEqual(0);

  await page.mouse.move(900, 300);
  await expect.poll(async () => (await player.boundingBox())?.x ?? 0).toBeLessThan(0);
  await handle.focus();
  await expect(handle).toBeFocused();
  await expect.poll(async () => (await player.boundingBox())?.x ?? -1).toBeGreaterThanOrEqual(0);
});

test.describe('ClientRouter and persistent music', () => {
  test('keeps one playing audio instance across home, blog, article, and history', async ({ page }) => {
    await page.goto('./');
    const audio = page.locator('[data-music-audio]');
    await expect(audio).toHaveCount(1);
    await audio.evaluate((element: HTMLAudioElement) => {
      element.muted = true;
      (window as Window & { __ponylabAudio?: HTMLAudioElement }).__ponylabAudio = element;
    });

    await page.locator('[data-music-toggle]').click();
    await page.locator('[data-music-play]').click();
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
    const timeBeforeRoute = await audio.evaluate((element) => (element as HTMLAudioElement).currentTime);

    await page.getByRole('link', { name: '博客', exact: true }).click();
    await expect(page).toHaveURL(/\/blog\/$/);
    expect(
      await page.evaluate(
        () =>
          (window as Window & { __ponylabAudio?: HTMLAudioElement }).__ponylabAudio ===
          document.querySelector('[data-music-audio]'),
      ),
    ).toBe(true);
    await expect(page.locator('[data-music-audio]')).toHaveCount(1);
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(timeBeforeRoute);

    await page
      .locator(
        '[data-blog-post] .archive-post[href="/blog/astro/ponylab-content-foundation/"]',
      )
      .click();
    await expect(page).toHaveURL(/\/blog\/astro\/ponylab-content-foundation\/$/);
    await expect(page.locator('[data-music-audio]')).toHaveCount(1);
    await expect(page.locator('[data-article-content]')).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(page.locator('[data-music-audio]')).toHaveCount(1);
  });

  test('restores track, position, volume, and mute while keeping the panel collapsed', async ({ page }) => {
    await page.goto('./blog/');
    const audio = page.locator('[data-music-audio]');
    await page.locator('[data-music-toggle]').click();
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).readyState)).toBeGreaterThan(0);
    await audio.evaluate((element: HTMLAudioElement) => {
      element.volume = 0.4;
      element.currentTime = 2;
      element.dispatchEvent(new Event('timeupdate'));
    });
    await page.locator('[data-music-mute]').click();

    await page.reload();
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).readyState)).toBeGreaterThan(0);
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(1.7);
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(true);
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).volume)).toBeCloseTo(0.4, 1);
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).muted)).toBe(true);
    await expect(page.locator('[data-music-player]')).toHaveAttribute('data-expanded', 'false');
    await expect(page.locator('[data-music-title]')).toHaveText('17');
  });

  test('reports an unavailable local track without breaking navigation', async ({ page }) => {
    await page.route('**/audio/*.mp3', (route) => route.abort());
    await page.goto('./');
    await page.locator('[data-music-toggle]').click();
    await page.locator('[data-music-play]').click();
    await expect(page.locator('[data-music-status]')).toContainText('音频加载失败');
    await expect(page.locator('[data-music-player]')).toHaveAttribute(
      'data-playback-state',
      'error',
    );
    await expect(page.locator('[data-music-toggle-status]')).toHaveText('加载失败');

    await page.getByRole('link', { name: '项目', exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.locator('[data-project-explorer]')).toBeVisible();
  });
});
