import { expect, test } from '@playwright/test';

test('filters the complete project wall as a progressive enhancement', async ({ page }) => {
  const response = await page.goto('./projects/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: '项目' })).toBeVisible();
  await expect(page.locator('.page-header__count')).toHaveCount(0);
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(2);
  await expect(page.locator('[data-project-filter]')).toBeVisible();
  await expect(page.locator('[data-project-card] img')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2, name: '网站' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '学习' })).toBeVisible();

  const learningFilter = page.getByRole('button', { name: /学习 1/ });
  await learningFilter.focus();
  await expect(learningFilter).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(learningFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-project-filter-status]')).toHaveCount(0);

  const allFilter = page.getByRole('button', { name: /全部 2/ });
  await allFilter.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(2);

  const externalLink = page.getByRole('link', { name: /源代码/ }).first();
  await expect(externalLink).toHaveAttribute('target', '_blank');
  await expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer');
});

test.describe('projects without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('keeps every project visible and hides non-functional filters', async ({ page }) => {
    await page.goto('./projects/');

    await expect(page.locator('[data-project-filter]')).toBeHidden();
    await expect(page.locator('[data-project-card]:visible')).toHaveCount(2);
    await expect(page.getByRole('heading', { level: 3, name: 'PonyLab' })).toBeVisible();
  });
});

test.describe('about without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('keeps the profile, status, and hobby archive available', async ({ page }) => {
    await page.goto('./about/');

    await expect(page.getByRole('heading', { level: 2, name: 'XMDEMAMO' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: '当前状态' })).toBeVisible();
    await expect(page.locator('[data-about-timeline-item]')).toHaveCount(0);
    await expect(page.locator('[data-hobby-card]')).toHaveCount(12);
    await expect(page.locator('[data-hobby-filter]')).toBeHidden();
    await expect(page.locator('[data-hobby-panel][data-active="true"]')).toHaveCount(1);
  });
});

test('renders the completed dossier and library-style hobby cabinet', async ({ page }) => {
  const response = await page.goto('./about/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: '关于我' })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'XMDEMAMO' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: '当前状态' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '时间线' })).toHaveCount(0);
  await expect(page.locator('[data-about-timeline-item]')).toHaveCount(0);
  await expect(page.locator('[data-hobby-stage]')).toHaveCount(1);
  await expect(page.locator('[data-hobby-card]')).toHaveCount(12);
  await expect(page.locator('[data-hobby-filter-value]')).toHaveText([
    '游戏 4',
    '动漫 4',
    '音乐 4',
  ]);
  await expect(page.locator('[data-hobby-card]:visible')).toHaveCount(4);

  const animeFilter = page.getByRole('button', { name: /动漫 4/ });
  await animeFilter.click();
  await expect(animeFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-hobby-card]:visible')).toHaveCount(4);
  await expect(page.locator('[data-hobby-card][aria-selected="true"]')).toHaveText(
    /碧蓝之海/,
  );
  await expect(page.locator('[data-hobby-filter-status]')).toHaveCount(0);

  const hobbyAlts = await page.locator('[data-hobby-panel] picture img').evaluateAll((images) =>
    images.map((image) => image.getAttribute('alt')),
  );
  expect(hobbyAlts).toHaveLength(12);
  expect(hobbyAlts.every((alt) => Boolean(alt?.trim()))).toBe(true);
});

test('switches the complete hobby detail and supports tab-list keyboard navigation', async ({ page }) => {
  await page.goto('./about/');

  const limbus = page.getByRole('tab', { name: /Limbus Company/ });
  const ruina = page.getByRole('tab', { name: /Library of Ruina/ });
  const blackSouls = page.getByRole('tab', { name: /BLACK SOULS II/ });

  await expect(limbus).toHaveAttribute('aria-selected', 'true');
  await ruina.click();
  await expect(ruina).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-hobby-panel][data-active="true"]')).toHaveAttribute(
    'data-hobby-slug',
    'library-of-ruina',
  );

  await ruina.focus();
  await page.keyboard.press('ArrowDown');
  await expect(blackSouls).toBeFocused();
  await expect(blackSouls).toHaveAttribute('aria-selected', 'true');

  await page.getByRole('button', { name: /音乐 4/ }).click();
  await expect(page.getByRole('tab', { name: /Mili/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(
    page.locator('[data-hobby-panel][data-active="true"] .hobby-detail__title'),
  ).toHaveText('Mili');
  await expect(
    page.locator('[data-hobby-panel][data-active="true"] .hobby-detail__description em'),
  ).toHaveText('Scientific Witchery');
  await expect(page.locator('.hobby-detail__tags')).toHaveCount(0);
});

test('uses category-native media frames, a restrained desktop selection, and a horizontal mobile catalog', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./about/');

  const desktop = await page.locator('[data-hobby-stage]').evaluate((stage) => {
    const catalog = document.querySelector<HTMLElement>('[data-hobby-catalog]')!;
    const hero = stage.querySelector<HTMLImageElement>('picture img')!;
    const selected = catalog.querySelector<HTMLElement>('[aria-selected="true"]')!;
    const stageRect = stage.getBoundingClientRect();
    const catalogRect = catalog.getBoundingClientRect();

    return {
      catalogIsLeft: catalogRect.right <= stageRect.left,
      heroFit: getComputedStyle(hero).objectFit,
      selectedTransform: getComputedStyle(selected).transform,
      stageHeight: stageRect.height,
    };
  });

  expect(desktop.catalogIsLeft).toBe(true);
  expect(desktop.heroFit).toBe('cover');
  expect(desktop.selectedTransform).toBe('none');

  await page.locator('[data-hobby-filter-value="anime"]').click();
  const animeHero = page.locator('[data-hobby-panel][data-active="true"] picture img');
  const animeBackdrop = page.locator(
    '[data-hobby-panel][data-active="true"] [data-hobby-backdrop]',
  );
  await expect(animeHero).toHaveCSS('object-fit', 'contain');
  await expect(animeHero).toHaveCSS('object-position', '100% 50%');
  await expect(animeHero.locator('xpath=..')).toHaveCSS('transform', 'none');
  await expect(animeBackdrop).toHaveCSS('background-image', /url\(/u);
  await expect(animeBackdrop).not.toHaveCSS('opacity', '0');
  const animeMediaRatio = await page
    .locator('[data-hobby-panel][data-active="true"] [data-hobby-media]')
    .evaluate((media) => {
      const rect = media.getBoundingClientRect();
      return rect.width / rect.height;
    });
  expect(animeMediaRatio).toBeCloseTo(2 / 3, 2);
  const animeMediaSizes = await page
    .locator('[data-hobby-panel][data-hobby-type="anime"] [data-hobby-media]')
    .evaluateAll((items) => items.map((item) => {
      const rect = item.getBoundingClientRect();
      return `${Math.round(rect.width)}x${Math.round(rect.height)}`;
    }));
  expect(new Set(animeMediaSizes).size).toBe(1);

  await page.locator('[data-hobby-filter-value="music"]').click();
  await page.locator('[data-hobby-entry][data-hobby-slug="p-maru-sama"]').click();
  const pMaruPicture = page.locator(
    '[data-hobby-panel][data-hobby-slug="p-maru-sama"] picture',
  );
  await expect(pMaruPicture.locator('img')).toHaveCSS('object-fit', 'cover');
  await expect(pMaruPicture).toHaveCSS('transform', 'none');
  await expect(pMaruPicture).toHaveCSS('mask-image', 'none');
  await expect(pMaruPicture).toHaveCSS('width', /%|px/u);

  const pMaruLayout = await page
    .locator('[data-hobby-panel][data-hobby-slug="p-maru-sama"]')
    .evaluate((panel) => {
      const media = panel.querySelector<HTMLElement>('[data-hobby-media]')!;
      const content = panel.querySelector<HTMLElement>('.hobby-detail__content')!;
      const mediaRect = media.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();

      return {
        separated: contentRect.right <= mediaRect.left,
        mediaRatio: mediaRect.width / mediaRect.height,
        overlay: getComputedStyle(panel, '::before').backgroundImage,
      };
    });
  expect(pMaruLayout.separated).toBe(true);
  expect(pMaruLayout.mediaRatio).toBeCloseTo(1, 2);
  expect(pMaruLayout.overlay).toBe('none');

  const musicMediaSizes = await page
    .locator('[data-hobby-panel][data-hobby-type="music"] [data-hobby-media]')
    .evaluateAll((items) => items.map((item) => {
      const rect = item.getBoundingClientRect();
      return `${Math.round(rect.width)}x${Math.round(rect.height)}`;
    }));
  expect(new Set(musicMediaSizes).size).toBe(1);

  await expect(page.locator('[data-hobby-stage]')).toHaveJSProperty(
    'clientHeight',
    Math.round(desktop.stageHeight),
  );

  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await page.locator('[data-hobby-catalog]').evaluate((catalog) => {
    const stage = document.querySelector<HTMLElement>('[data-hobby-stage]')!;
    const activePanel = document.querySelector<HTMLElement>(
      '[data-hobby-panel][data-active="true"]',
    )!;
    const media = activePanel.querySelector<HTMLElement>('[data-hobby-media]')!;
    const content = activePanel.querySelector<HTMLElement>('.hobby-detail__content')!;
    const catalogRect = catalog.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const mediaRect = media.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();

    return {
      catalogOffset: catalogRect.top - stageRect.bottom,
      horizontalScroll: catalog.scrollWidth > catalog.clientWidth,
      mediaIsAboveContent: mediaRect.bottom <= contentRect.top,
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(mobile.catalogOffset).toBeGreaterThanOrEqual(-1);
  expect(mobile.horizontalScroll).toBe(true);
  expect(mobile.mediaIsAboveContent).toBe(true);
  expect(mobile.pageOverflow).toBeLessThanOrEqual(1);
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
    await expect(grids).toHaveCount(2);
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
    '/projects/',
  );
  await expect(page.locator('.site-stats')).toHaveCount(0);
});
