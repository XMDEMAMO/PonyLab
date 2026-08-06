import { expect, test } from '@playwright/test';

const copy = {
  device: 'DEVICE // PONYLAB',
  waiting: 'AWAITING TRANSMISSION',
  signal: 'SIGNAL DETECTED',
  source: 'SOURCE : UNKNOWN',
  receiving: 'RECEIVING PRESCRIPT',
  message: {
    primary: 'Sleep for a total of 800 hours per day',
    translation: '致……请每日睡足八百小时',
  },
  delivered: 'PRESCRIPT DELIVERED',
};

const messages = [
  copy.message,
  {
    primary: 'Drink a liter of milk, warm up before you go play',
    translation: '喝下一升牛奶，运动前请热身',
  },
  {
    primary: 'Only eat, or write, or pull the trigger with your right hand',
    translation: '请在吃饭，写字，或扣下扳机时使用右手',
  },
  {
    primary: 'In 30 minutes find a groom or bride, bonus if brunette',
    translation: '在30分钟内找到一名伴侣，棕色头发为佳',
  },
  {
    primary: 'In 90 hours spill their insides, paint your room picturesque',
    translation: '90小时内挥洒他们的内脏，将房间粉刷一新',
  },
  {
    primary: 'In 400,000 meters, turn right',
    translation: '致……请在400,000米后右转',
  },
  {
    primary: 'Pick up a knife and stab a familiar warm body',
    translation: '捡起一把刀，刺入温暖而又熟悉的身体',
  },
  {
    primary: 'Do not go home until you finish reading the value of e',
    translation: '致……在读完自然常数e之前不要回家',
  },
];

test('reveals the source with an upward fade instead of a hard cut', async ({ page }) => {
  await page.goto('./', { waitUntil: 'domcontentloaded' });

  const terminal = page.locator('[data-terminal-typing-root]');
  const source = terminal.locator('[data-terminal-source]');
  await expect(terminal).toHaveAttribute('data-terminal-source-visible', 'false');
  await expect.poll(async () => source.evaluate((element) => getComputedStyle(element).opacity), {
    timeout: 1_000,
  }).toBe('0');

  const hiddenStyle = await source.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      opacity: style.opacity,
      transform: style.transform,
      transitionDuration: style.transitionDuration,
      transitionProperty: style.transitionProperty,
      visibility: style.visibility,
    };
  });
  const transitionProperties = hiddenStyle.transitionProperty
    .split(',')
    .map((property) => property.trim());
  const transitionDurations = hiddenStyle.transitionDuration
    .split(',')
    .map((duration) => Number.parseFloat(duration));

  expect(hiddenStyle.opacity).toBe('0');
  expect(hiddenStyle.visibility).toBe('hidden');
  expect(hiddenStyle.transform).not.toBe('none');
  expect(transitionProperties).toEqual(expect.arrayContaining(['opacity', 'transform']));
  expect(transitionDurations.every((duration) => duration > 0)).toBe(true);

  await expect(terminal).toHaveAttribute('data-terminal-source-visible', 'true', {
    timeout: 3_000,
  });
  await expect(source).toBeVisible();
  await expect.poll(async () => source.evaluate((element) => getComputedStyle(element).transform), {
    timeout: 1_000,
  }).toBe('none');
});

test('randomizes the initial prescript, decodes in parallel, and stops on the exact text', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');

  const initialMessage = messages[4];
  const terminal = page.locator('[data-terminal-typing-root]');
  const message = terminal.locator('[data-terminal-message]');
  const primary = terminal.locator('[data-terminal-message-primary]');
  const translation = terminal.locator('[data-terminal-message-translation]');
  await expect(terminal.locator('[data-terminal-device]')).toHaveText(copy.device);
  await expect(terminal.locator('[data-terminal-waiting]')).toHaveText(copy.waiting);
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'decoding', { timeout: 5_000 });
  await expect(terminal).toHaveAttribute('data-terminal-message-index', '4');
  await expect(terminal.locator('[data-terminal-signal]')).toHaveText(copy.signal);
  await expect(terminal.locator('[data-terminal-source]')).toHaveText(copy.source);
  await expect(terminal.locator('[data-terminal-receiving]')).toHaveText(copy.receiving);
  await expect(terminal.locator('[data-terminal-character]')).toHaveCount(
    [...initialMessage.primary, ...initialMessage.translation].length,
  );

  await expect.poll(async () => terminal.locator(
    '[data-terminal-character][data-locked="false"]',
  ).count()).toBeGreaterThan(1);
  await expect.poll(async () => terminal.locator(
    '[data-terminal-character][data-locked="true"]',
  ).count()).toBeGreaterThan(3);
  await expect.poll(async () => terminal.locator('[data-terminal-character]').evaluateAll((spans) => {
    const unlocked = spans.flatMap((span, index) =>
      span.getAttribute('data-locked') === 'false' ? [index] : []);
    const locked = spans.flatMap((span, index) =>
      span.getAttribute('data-locked') === 'true' && span.textContent?.trim() ? [index] : []);
    return locked.some((lockedIndex) => unlocked.some((unlockedIndex) => unlockedIndex < lockedIndex));
  })).toBe(true);

  expect(await primary.textContent()).not.toBe(initialMessage.primary);
  await expect(terminal).toHaveAttribute('data-prescript-stage', /delivered|complete/, {
    timeout: 6_000,
  });
  await expect(primary).toHaveText(initialMessage.primary);
  await expect(translation).toHaveText(initialMessage.translation);
  const primaryStyle = await primary.evaluate((element) => {
    const style = getComputedStyle(element);
    return { color: style.color, fontSize: Number.parseFloat(style.fontSize) };
  });
  const translationStyle = await translation.evaluate((element) => {
    const style = getComputedStyle(element);
    return { color: style.color, fontSize: Number.parseFloat(style.fontSize) };
  });
  expect(translationStyle.fontSize).toBeLessThan(primaryStyle.fontSize);
  expect(translationStyle.color).not.toBe(primaryStyle.color);
  expect(await translation.getAttribute('lang')).toBe('zh-CN');
  await expect(terminal.locator('[data-terminal-delivered]')).toHaveText(copy.delivered);
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'complete', { timeout: 3_000 });
  await expect(terminal).toHaveAttribute('data-terminal-loop', 'stopped');
  await expect(terminal.locator('[data-terminal-character][data-locked="false"]')).toHaveCount(0);

  const stableText = await message.textContent();
  await page.waitForTimeout(250);
  expect(await message.textContent()).toBe(stableText);
});

test('switching theme does not restart the active decode', async ({ page }) => {
  await page.goto('./');

  const terminal = page.locator('[data-terminal-typing-root]');
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'decoding', { timeout: 5_000 });
  const initialIndex = Number(await terminal.getAttribute('data-terminal-message-index'));
  const initialMessage = messages[initialIndex];
  await page.locator('[data-theme-trigger]').click();
  await page.locator('[data-theme-option="dark"]').click();

  await expect(terminal).not.toHaveAttribute('data-prescript-stage', 'idle');
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'complete', { timeout: 6_000 });
  await expect(terminal.locator('[data-terminal-message-primary]')).toHaveText(initialMessage.primary);
  await expect(terminal.locator('[data-terminal-message-translation]')).toHaveText(
    initialMessage.translation,
  );
});

test('holds the delivered prescript for ten seconds before selecting another', async ({ page }) => {
  await page.goto('./');

  const terminal = page.locator('[data-terminal-typing-root]');
  const primary = terminal.locator('[data-terminal-message-primary]');
  const translation = terminal.locator('[data-terminal-message-translation]');
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'delivered', { timeout: 7_000 });
  const initialIndex = Number(await terminal.getAttribute('data-terminal-message-index'));
  const initialMessage = messages[initialIndex];
  expect(initialIndex).toBeGreaterThanOrEqual(0);
  expect(initialIndex).toBeLessThan(messages.length);
  await expect(primary).toHaveText(initialMessage.primary);
  await expect(translation).toHaveText(initialMessage.translation);

  await page.waitForTimeout(9_000);
  await expect(terminal).toHaveAttribute('data-terminal-message-index', String(initialIndex));
  await expect(primary).toHaveText(initialMessage.primary);
  await expect(translation).toHaveText(initialMessage.translation);

  await expect(terminal).not.toHaveAttribute('data-terminal-message-index', String(initialIndex), {
    timeout: 2_000,
  });
  await expect(terminal).toHaveAttribute('data-terminal-cycle', 'rotation');
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'complete');
  await expect(terminal).toHaveAttribute('data-terminal-loop', 'running');
  const nextIndex = Number(await terminal.getAttribute('data-terminal-message-index'));
  expect(nextIndex).not.toBe(initialIndex);
  expect(nextIndex).toBeGreaterThanOrEqual(0);
  expect(nextIndex).toBeLessThan(messages.length);
  await expect(terminal).toHaveAttribute('data-terminal-loop', 'stopped', { timeout: 4_000 });
  await expect(primary).toHaveText(messages[nextIndex].primary);
  await expect(translation).toHaveText(messages[nextIndex].translation);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('keeps the complete prescript available as the fallback', async ({ page }) => {
    await page.goto('./');

    const terminal = page.locator('[data-terminal-typing-root]');
    await expect(terminal).toHaveAttribute('data-terminal-state', 'fallback');
    await expect(terminal.locator('[data-terminal-device]')).toHaveText(copy.device);
    await expect(terminal.locator('[data-terminal-waiting]')).toHaveText(copy.waiting);
    await expect(terminal.locator('[data-terminal-signal]')).toHaveText(copy.signal);
    await expect(terminal.locator('[data-terminal-source]')).toHaveText(copy.source);
    await expect(terminal.locator('[data-terminal-receiving]')).toHaveText(copy.receiving);
    await expect(terminal.locator('[data-terminal-message-primary]')).toHaveText(copy.message.primary);
    await expect(terminal.locator('[data-terminal-message-translation]')).toHaveText(
      copy.message.translation,
    );
    await expect(terminal.locator('[data-terminal-delivered]')).toHaveText(copy.delivered);
  });
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('shows the complete prescript without a scramble loop', async ({ page }) => {
    await page.goto('./');

    const terminal = page.locator('[data-terminal-typing-root]');
    await expect(terminal).toHaveAttribute('data-terminal-state', 'static');
    await expect(terminal).toHaveAttribute('data-prescript-stage', 'complete');
    await expect(terminal).toHaveAttribute('data-terminal-loop', 'stopped');
    const initialIndex = Number(await terminal.getAttribute('data-terminal-message-index'));
    const initialMessage = messages[initialIndex];
    expect(initialIndex).toBeGreaterThanOrEqual(0);
    expect(initialIndex).toBeLessThan(messages.length);
    await expect(terminal.locator('[data-terminal-message-primary]')).toHaveText(initialMessage.primary);
    await expect(terminal.locator('[data-terminal-message-translation]')).toHaveText(
      initialMessage.translation,
    );
    await expect(terminal.locator('[data-terminal-character]')).toHaveCount(0);

    await expect(terminal).not.toHaveAttribute('data-terminal-message-index', String(initialIndex), {
      timeout: 11_000,
    });
    const nextIndex = Number(await terminal.getAttribute('data-terminal-message-index'));
    await expect(terminal.locator('[data-terminal-message-primary]')).toHaveText(
      messages[nextIndex].primary,
    );
    await expect(terminal.locator('[data-terminal-message-translation]')).toHaveText(
      messages[nextIndex].translation,
    );
    await expect(terminal).toHaveAttribute('data-terminal-state', 'static');
    await expect(terminal).toHaveAttribute('data-terminal-loop', 'stopped');
  });
});

test('keeps the message stable and contained at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');

  const terminal = page.locator('[data-terminal-typing-root]');
  const message = terminal.locator('[data-terminal-message]');
  await expect(terminal).toHaveAttribute('data-prescript-stage', 'decoding', { timeout: 5_000 });
  const decodingHeight = await message.evaluate((element) => element.getBoundingClientRect().height);

  await expect(terminal).toHaveAttribute('data-prescript-stage', 'complete', { timeout: 6_000 });
  expect(await message.evaluate((element) => element.getBoundingClientRect().height)).toBe(decodingHeight);
  expect(await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }))).toEqual({ clientWidth: 320, scrollWidth: 320 });
});
