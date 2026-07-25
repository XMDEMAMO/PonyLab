import { describe, expect, it } from 'vitest';

import {
  getBlogResults,
  getCategoryCounts,
  getTagCounts,
  groupPostsByArchive,
  parseBlogSearchParams,
  serializeBlogSearchParams,
} from '../../src/utils/blog';
import { FIXTURE_PAGE_SIZE, postFixtures } from '../fixtures/posts';

describe('blog taxonomy query', () => {
  it('searches title, summary, and tags before applying the active tag', () => {
    expect(
      getBlogResults(
        postFixtures,
        { q: 'beta', tag: 'typescript', page: 1 },
        FIXTURE_PAGE_SIZE,
      ).items.map((post) => post.id),
    ).toEqual(['astro/same-date-beta']);

    expect(
      getBlogResults(
        postFixtures,
        { q: 'typescript', tag: 'astro', page: 1 },
        FIXTURE_PAGE_SIZE,
      ).totalItems,
    ).toBe(0);
  });

  it('filters the canonical published order by tag and category slugs', () => {
    const result = getBlogResults(
      postFixtures,
      { tag: 'astro', category: 'technology', page: 1 },
      FIXTURE_PAGE_SIZE,
    );

    expect(result.totalItems).toBe(2);
    expect(result.items.map((post) => post.id)).toEqual([
      'astro/same-date-alpha',
      'astro/older-post',
    ]);
  });

  it('derives, deduplicates, and counts tags from published post data', () => {
    expect(getTagCounts(postFixtures)).toEqual([
      { displayName: 'Astro', slug: 'astro', count: 4 },
      { displayName: 'TypeScript', slug: 'typescript', count: 1 },
    ]);
    expect(getCategoryCounts(postFixtures)).toEqual([
      { displayName: '技术', slug: 'technology', count: 3 },
      { displayName: '随笔', slug: 'notes', count: 2 },
    ]);
  });

  it('automatically exposes a new tag and counts case variants once per post', () => {
    const dynamicPosts = [
      ...postFixtures,
      {
        id: 'future/new-tag',
        data: {
          title: '自动标签测试',
          description: '来自临时内存数据',
          pubDate: new Date('2028-02-01T00:00:00+08:00'),
          category: '技术',
          tags: ['New Tag', 'new tag', 'Astro'],
          draft: false,
          pinned: false,
        },
      },
    ];

    expect(getTagCounts(dynamicPosts)).toContainEqual({
      displayName: 'New Tag',
      slug: 'new-tag',
      count: 1,
    });
  });
});

describe('blog pagination and URL state', () => {
  it('paginates after filtering and clamps an out-of-range page', () => {
    const secondPage = getBlogResults(
      postFixtures,
      { page: 2 },
      FIXTURE_PAGE_SIZE,
    );
    const clampedPage = getBlogResults(
      postFixtures,
      { page: 99 },
      FIXTURE_PAGE_SIZE,
    );

    expect(secondPage.items.map((post) => post.id)).toEqual([
      'astro/same-date-alpha',
      'astro/same-date-beta',
    ]);
    expect(secondPage).toMatchObject({ page: 2, totalItems: 5, totalPages: 3 });
    expect(clampedPage.items.map((post) => post.id)).toEqual([
      'astro/older-post',
    ]);
    expect(clampedPage.page).toBe(3);
  });

  it('accepts dynamic tag slugs, declared category slugs, and positive pages from the URL', () => {
    expect(
      parseBlogSearchParams(
        new URLSearchParams('tag=astro&category=notes&page=3'),
      ),
    ).toEqual({ tag: 'astro', category: 'notes', page: 3 });
    expect(
      parseBlogSearchParams(
        new URLSearchParams('q=%E5%86%85%E5%AE%B9%E9%9B%86%E5%90%88&page=2'),
      ),
    ).toEqual({ q: '内容集合', page: 2 });
    expect(
      parseBlogSearchParams(
        new URLSearchParams('tag=unknown&category=missing&page=-4&q=ignored'),
      ),
    ).toEqual({
      q: 'ignored',
      tag: 'unknown',
      category: 'missing',
      page: 1,
    });
  });

  it('serializes a stable progressive-enhancement query and omits page one', () => {
    expect(
      serializeBlogSearchParams({
        tag: 'astro',
        category: 'technology',
        page: 2,
      }).toString(),
    ).toBe('tag=astro&category=technology&page=2');
    expect(
      serializeBlogSearchParams({ q: '  Astro 内容  ', page: 1 }).toString(),
    ).toBe('q=Astro+%E5%86%85%E5%AE%B9');
    expect(serializeBlogSearchParams({ page: 1 }).toString()).toBe('');
  });
});

describe('blog archive', () => {
  it('groups published posts by calendar year and month in date order, not pin order', () => {
    const archive = groupPostsByArchive(postFixtures);

    expect(archive.map((group) => group.year)).toEqual(['2026', '2025']);
    expect(archive[0]?.months.map((month) => month.label)).toEqual([
      '6月',
      '5月',
      '1月',
    ]);
    expect(archive[0]?.months.flatMap((month) => month.posts.map((post) => post.id))).toEqual([
      'notes/pinned-newer',
      'astro/same-date-alpha',
      'astro/same-date-beta',
      'notes/pinned-older',
    ]);
  });

  it('extracts a newly introduced year from pubDate and places it first', () => {
    const nextYearPost = {
      id: 'future/automatic-year',
      data: {
        title: '下一年文章',
        description: '来自临时内存数据',
        pubDate: new Date('2028-01-01T00:00:00+08:00'),
        category: '技术',
        tags: ['Future'],
        draft: false,
        pinned: false,
      },
    } as const;

    expect(groupPostsByArchive([...postFixtures, nextYearPost]).map(({ year }) => year)).toEqual([
      '2028',
      '2026',
      '2025',
    ]);
  });

  it('paginates a generated large article set without template data', () => {
    const manyPosts = Array.from({ length: 25 }, (_, index) => ({
      id: `generated/post-${index + 1}`,
      data: {
        title: `临时文章 ${index + 1}`,
        description: '用于验证大量文章排列',
        pubDate: new Date(`2027-01-${String((index % 25) + 1).padStart(2, '0')}T00:00:00+08:00`),
        category: '技术',
        tags: ['Load Test'],
        draft: false,
        pinned: false,
      },
    }));

    const results = getBlogResults(manyPosts, { page: 2 }, 12);

    expect(results).toMatchObject({ page: 2, totalItems: 25, totalPages: 3 });
    expect(results.items).toHaveLength(12);
  });
});
