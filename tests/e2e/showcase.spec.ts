import { expect, test } from '@playwright/test';

test('filters the complete project wall as a progressive enhancement', async ({ page }) => {
  const response = await page.goto('./projects/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: '项目' })).toBeVisible();
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(4);
  await expect(page.locator('[data-project-filter]')).toBeVisible();
  await expect(page.locator('[data-project-card] img')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2, name: '网站' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '工具' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '实验' })).toBeVisible();

  const toolFilter = page.getByRole('button', { name: /工具 1/ });
  await toolFilter.focus();
  await expect(toolFilter).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(toolFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-project-filter-status]')).toHaveText(
    '当前显示工具项目 1 个。',
  );

  const allFilter = page.getByRole('button', { name: /全部 4/ });
  await allFilter.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(4);

  const externalLink = page.getByRole('link', { name: /源代码/ });
  await expect(externalLink).toHaveAttribute('target', '_blank');
  await expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer');
});

test.describe('projects without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('keeps every project visible and hides non-functional filters', async ({ page }) => {
    await page.goto('./projects/');

    await expect(page.locator('[data-project-filter]')).toBeHidden();
    await expect(page.locator('[data-project-card]:visible')).toHaveCount(4);
    await expect(page.getByRole('heading', { level: 3, name: 'PonyLab' })).toBeVisible();
  });
});

test.describe('about without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('keeps the profile, status, and every hobby readable', async ({ page }) => {
    await page.goto('./about/');

    await expect(page.getByRole('heading', { level: 2, name: '作者名称待填写' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: '当前状态' })).toBeVisible();
    await expect(page.locator('[data-about-timeline-item]')).toHaveCount(3);
    await expect(page.locator('[data-hobby-card]')).toHaveCount(9);
    await expect(page.locator('[data-hobby-filter]')).toBeHidden();
  });
});

test('renders the dossier, timeline, and one filterable hobby cabinet', async ({ page }) => {
  const response = await page.goto('./about/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: '关于我' })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: '作者名称待填写' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: '当前状态' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '时间线' })).toBeVisible();
  await expect(page.locator('[data-about-timeline-item]')).toHaveCount(3);
  await expect(page.locator('[data-hobby-grid]')).toHaveCount(1);
  await expect(page.locator('[data-hobby-card]')).toHaveCount(9);
  await expect(page.locator('[data-hobby-filter-value]')).toHaveText([
    '全部 9',
    '作品 2',
    '角色 3',
    '游戏 3',
    '番剧 1',
  ]);

  const animeFilter = page.getByRole('button', { name: /番剧 1/ });
  await animeFilter.click();
  await expect(animeFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-hobby-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-hobby-filter-status]')).toHaveText(
    '当前显示番剧 1 项。',
  );

  const hobbyAlts = await page.locator('[data-hobby-card] img').evaluateAll((images) =>
    images.map((image) => image.getAttribute('alt')),
  );
  expect(hobbyAlts).toHaveLength(9);
  expect(hobbyAlts.every((alt) => Boolean(alt?.trim()))).toBe(true);
});

test('uses a sharp desktop dossier and keeps the full portrait visible', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./about/');

  const layout = await page.locator('[data-about-profile]').evaluate((profile) => {
    const portrait = profile.querySelector('img')!;
    const style = getComputedStyle(profile);

    return {
      columns: style.gridTemplateColumns.split(' ').length,
      borderRadius: style.borderRadius,
      portraitFit: getComputedStyle(portrait).objectFit,
    };
  });

  expect(layout.columns).toBe(3);
  expect(layout.borderRadius).toBe('0px');
  expect(layout.portraitFit).toBe('contain');
});

test('renders an independent square portrait cell on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./about/');

  const layout = await page.locator('[data-about-profile]').evaluate((profile) => {
    const portrait = profile.querySelector<HTMLElement>('.about-dossier__portrait')!;
    const identity = profile.querySelector<HTMLElement>('.about-dossier__identity')!;
    const portraitRect = portrait.getBoundingClientRect();
    const identityRect = identity.getBoundingClientRect();

    return {
      portraitRatio: portraitRect.width / portraitRect.height,
      portraitHeight: portraitRect.height,
      identityHeight: identityRect.height,
    };
  });

  expect(layout.portraitRatio).toBeCloseTo(1, 1);
  expect(layout.portraitHeight).toBeLessThan(layout.identityHeight);
});

for (const route of ['./projects/', './about/'] as const) {
  test(`${route} stays inside a 320px viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(route);

    const width = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(width.scroll).toBeLessThanOrEqual(width.client + 1);
  });
}

test('uses the planned one, two, and three-column project grid', async ({ page }) => {
  await page.goto('./projects/');

  for (const [width, expectedColumns] of [[390, 1], [768, 2], [1440, 3]] as const) {
    await page.setViewportSize({ width, height: 900 });
    const grids = page.locator('[data-project-grid]');
    await expect(grids).toHaveCount(3);
    const columns = await grids.evaluateAll((items) =>
      items.map((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length),
    );
    expect(columns.every((count) => count === expectedColumns)).toBe(true);
  }
});

test('separates project category labels from complete outline titles', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./projects/');

  const layouts = await page.locator('[data-project-group] > header').evaluateAll((headers) =>
    headers.map((header) => {
      const label = header.querySelector('p')!.getBoundingClientRect();
      const title = header.querySelector('h2')!;
      const titleRect = title.getBoundingClientRect();
      const style = getComputedStyle(title);

      return {
        separated: label.bottom <= titleRect.top,
        visibleOverflow: style.overflowX !== 'hidden' && style.overflowY !== 'hidden',
        contained: titleRect.bottom <= header.getBoundingClientRect().bottom + 1,
      };
    }),
  );

  expect(layouts.every(({ separated }) => separated)).toBe(true);
  expect(layouts.every(({ visibleOverflow }) => visibleOverflow)).toBe(true);
  expect(layouts.every(({ contained }) => contained)).toBe(true);
});

test('keeps the projects entry on the refreshed home page', async ({ page }) => {
  await page.goto('./');

  const pageLinks = page.locator('[data-home-page-links]');
  await expect(pageLinks.getByRole('link', { name: /项目/ })).toHaveAttribute(
    'href',
    '/PonyLab/projects/',
  );
  await expect(page.locator('.site-stats')).toHaveCount(0);
});
