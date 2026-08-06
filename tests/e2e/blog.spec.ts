import { expect, test, type Page } from '@playwright/test';
import { installClipboardMock } from './helpers/clipboard';

const fixturePosts = Array.from({ length: 25 }, (_, index) => ({
  id: `fixture-${index + 1}`,
  title: `测试文章 ${index + 1}`,
  description: index === 24 ? '联合搜索的特殊摘要' : '用于验证大量文章排列',
  category: index === 24 ? 'notes' : 'technology',
  tags:
    index === 24
      ? ['typescript']
      : index === 23
        ? ['astro', 'frontend-development']
        : ['astro'],
}));

function fixtureMarkup() {
  return fixturePosts
    .map(
      (post) =>
        `<li data-blog-post data-post-id="${post.id}" data-post-category="${post.category}" data-post-tags="${post.tags.join(' ')}" data-post-title="${post.title}" data-post-description="${post.description}"><a href="#${post.id}"><strong>${post.title}</strong><span>${post.description}</span></a></li>`,
    )
    .join('');
}

async function injectFixturePosts(page: Page): Promise<void> {
  await page.addInitScript((posts) => {
    const inject = () => {
      const list = document.querySelector<HTMLElement>('.archive-year__posts');

      if (!list || list.dataset.fixturePosts === 'true') return;
      list.dataset.fixturePosts = 'true';
      list.replaceChildren();

      for (const post of posts) {
        const card = document.createElement('article');
        card.dataset.blogPost = '';
        card.dataset.postId = post.id;
        card.dataset.postCategory = post.category;
        card.dataset.postTags = post.tags.join(' ');
        card.dataset.postTitle = post.title;
        card.dataset.postDescription = post.description;
        const title = document.createElement('h3');
        title.textContent = post.title;
        card.append(title);
        list.append(card);
      }
    };

    const observer = new MutationObserver(inject);
    observer.observe(document, { childList: true, subtree: true });
    inject();
  }, fixturePosts);
}

test('omits the page total and list reading time from the blog index', async ({ page }) => {
  await page.goto('./blog/');

  await expect(page.locator('.page-header__count')).toHaveCount(0);
  await expect(page.getByText(/分钟阅读/)).toHaveCount(0);
});

test.describe('blog progressive enhancement', () => {
  test.beforeEach(async ({ page }) => {
    await injectFixturePosts(page);
  });

  test('paginates after the complete static list and restores a direct page URL', async ({
    page,
  }) => {
    await page.goto('./blog/');

    await expect(page.locator('[data-filter-status]')).toContainText('共 25 篇文章');
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(12);
    await page.getByRole('button', { name: '下一页' }).click();
    await expect(page).toHaveURL(/\/PonyLab\/blog\/\?page=2$/);
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(12);
    await expect(page.locator('[data-pagination-status]')).toHaveText('第 2 / 3 页');

    await page.reload();
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(12);
    await expect(page.locator('[data-pagination-status]')).toHaveText('第 2 / 3 页');
  });

  test('combines filters, restores history, clears state, and copies the share URL', async ({
    page,
  }) => {
    await installClipboardMock(page);
    await page.goto('./blog/');

    await page.locator('[data-filter-kind="tag"][data-filter-value="typescript"]').click();
    await expect(page).toHaveURL(/tag=typescript/);
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(1);

    await page.locator('[data-filter-kind="category"][data-filter-value="technology"]').click();
    await expect(page).toHaveURL(/tag=typescript&category=technology/);
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(0);
    await expect(page.locator('[data-blog-empty]')).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/tag=typescript/);
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(1);

    await page.locator('[data-filter-clear]').click();
    await expect(page).toHaveURL(/\/PonyLab\/blog\/$/);
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(12);

    await page.locator('[data-filter-kind="tag"][data-filter-value="astro"]').click();
    await page.locator('[data-filter-copy]').click();
    await expect(page.locator('[data-filter-copy]')).toHaveText('链接已复制');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  });

  test('combines summary search with Tag filtering and supports keyboard shortcuts', async ({ page }) => {
    await page.goto('./blog/');

    await page.keyboard.press('/');
    const search = page.locator('[data-search-input]');
    await expect(search).toBeFocused();
    await search.fill('特殊摘要');
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(1);

    await page.locator('[data-filter-kind="tag"][data-filter-value="typescript"]').click();
    await expect(page).toHaveURL(/q=.*&tag=typescript/);
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(1);

    await search.press('Escape');
    await expect(search).not.toBeFocused();
    await expect(search).toHaveValue('');
    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(1);
  });

  test('keeps long filter labels and list cards inside a 320px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('./blog/');
    await page
      .locator('[data-filter-kind="tag"][data-filter-value="astro"]')
      .click();

    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(12);
    const width = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(width.scroll).toBeLessThanOrEqual(width.client + 1);
  });
});

test('builds direct, shareable tag, category, and archive routes', async ({ page }) => {
  const routes = [
    './tags/astro/',
    './tags/typescript/',
    './categories/technology/',
    './archive/',
  ];

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('main h1')).toBeVisible();
  }
});

test('pins each desktop year marker until its archive group leaves', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./blog/');

  await page.locator('[data-archive-year]').first().evaluate((group) => {
    const list = group.querySelector('ol')!;
    const post = list.querySelector('li')!;

    for (let index = 0; index < 14; index += 1) {
      list.append(post.cloneNode(true));
    }

    const spacer = document.createElement('div');
    spacer.style.height = '100vh';
    group.after(spacer);
  });

  const marker = page.locator('[data-archive-year-marker]').first();
  await expect(marker).toHaveCount(1);
  const metrics = await marker.evaluate((element) => {
    const group = element.closest<HTMLElement>('[data-archive-year]')!;
    const style = getComputedStyle(element);
    const groupTop = group.getBoundingClientRect().top + window.scrollY;

    return {
      position: style.position,
      stickyTop: Number.parseFloat(style.top),
      groupTop,
      groupBottom: groupTop + group.offsetHeight,
      markerHeight: element.getBoundingClientRect().height,
    };
  });

  await page.evaluate(
    ({ groupTop, stickyTop }) => window.scrollTo(0, groupTop - stickyTop + 120),
    metrics,
  );
  await expect.poll(() => marker.evaluate((element) => element.getBoundingClientRect().top)).toBeCloseTo(
    metrics.stickyTop,
    0,
  );

  await page.evaluate(
    ({ groupBottom, markerHeight, stickyTop }) =>
      window.scrollTo(0, groupBottom - markerHeight - stickyTop + 60),
    metrics,
  );
  await expect
    .poll(() => marker.evaluate((element) => element.getBoundingClientRect().top))
    .toBeLessThan(metrics.stickyTop);

  expect(metrics.position).toBe('sticky');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => marker.evaluate((element) => getComputedStyle(element).position)).toBe('static');
});

test.describe('blog without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the complete HTML list and does not pretend query pagination is static', async ({
    page,
  }) => {
    await page.route('**/PonyLab/blog/**', async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replaceAll(
        'data-blog-post',
        'data-blog-post hidden',
      );
      const listMarker = '<ol class="archive-year__posts"';
      const markerIndex = html.indexOf(listMarker);
      const openingEnd = markerIndex >= 0 ? html.indexOf('>', markerIndex) : -1;

      expect(markerIndex).toBeGreaterThanOrEqual(0);
      expect(openingEnd).toBeGreaterThan(markerIndex);
      await route.fulfill({
        response,
        body: `${html.slice(0, openingEnd + 1)}${fixtureMarkup()}${html.slice(openingEnd + 1)}`,
      });
    });

    await page.goto('./blog/?page=2&tag=astro');

    await expect(page.locator('[data-blog-post]:visible')).toHaveCount(25);
    await expect(page.getByRole('link', { name: /浏览完整归档/ })).toHaveAttribute(
      'href',
      '/PonyLab/archive/',
    );
    await expect(page.locator('[data-pagination]')).toBeHidden();
    await expect(page.locator('[data-filter-copy]')).toBeHidden();
  });
});
