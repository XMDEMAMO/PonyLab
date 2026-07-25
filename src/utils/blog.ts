import {
  categories,
  isTaxonomySlug,
  resolveTaxonomyEntry,
  toTaxonomySlug,
} from '../config/taxonomy';
import { siteConfig } from '../config/site';
import type { PostRecord } from '../types/content';
import { filterPublishedPosts, sortPosts, toArticleSlug } from './posts';
import { calculateReadingTime } from './reading-time';

export const BLOG_PAGE_SIZE = 12;

export interface BlogSearchState {
  q?: string;
  tag?: string;
  category?: string;
  page: number;
}

export interface BlogResults<TPost extends PostRecord = PostRecord> {
  items: TPost[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface TaxonomyCount {
  displayName: string;
  slug: string;
  count: number;
}

export interface ArchiveMonth<TPost extends PostRecord = PostRecord> {
  month: string;
  label: string;
  posts: TPost[];
}

export interface ArchiveYear<TPost extends PostRecord = PostRecord> {
  year: string;
  months: ArchiveMonth<TPost>[];
}

function normalizePage(page: number): number {
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export interface SearchPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  tagSlugs: string[];
  pubDate: string;
  readingTime: string;
  category: string;
  categorySlug: string;
}

function normalizeQuery(query: string | null | undefined): string | undefined {
  const normalized = query?.trim().replace(/\s+/g, ' ').slice(0, 120);

  return normalized || undefined;
}

function getPostTagSlugs(post: PostRecord): string[] {
  return [...new Set(post.data.tags.map(toTaxonomySlug))];
}

function getPostCategorySlug(post: PostRecord): string {
  return resolveTaxonomyEntry(post.data.category, categories).slug;
}

function matchesSearchState(post: PostRecord, state: BlogSearchState): boolean {
  const terms = normalizeQuery(state.q)
    ?.toLocaleLowerCase(siteConfig.language)
    .split(' ')
    .filter(Boolean) ?? [];
  const searchableText = [
    post.data.title,
    post.data.description,
    post.data.category,
    ...post.data.tags,
  ].join(' ').normalize('NFKC').toLocaleLowerCase(siteConfig.language);

  return (
    terms.every((term) => searchableText.includes(term)) &&
    (!state.tag || getPostTagSlugs(post).includes(state.tag)) &&
    (!state.category || getPostCategorySlug(post) === state.category)
  );
}

export function getBlogResults<TPost extends PostRecord>(
  posts: readonly TPost[],
  state: BlogSearchState,
  pageSize = BLOG_PAGE_SIZE,
): BlogResults<TPost> {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new RangeError('Blog page size must be a positive integer.');
  }

  const filteredPosts = sortPosts(filterPublishedPosts(posts)).filter((post) =>
    matchesSearchState(post, state),
  );
  const totalItems = filteredPosts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(normalizePage(state.page), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: filteredPosts.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems,
    totalPages,
  };
}

function getDerivedTaxonomyCounts<TPost extends PostRecord>(
  posts: readonly TPost[],
  selectNames: (post: TPost) => readonly string[],
  resolveSlug: (displayName: string) => string = toTaxonomySlug,
): TaxonomyCount[] {
  const counts = new Map<string, TaxonomyCount>();

  for (const post of filterPublishedPosts(posts)) {
    const postNames = new Map<string, string>();

    for (const rawName of selectNames(post)) {
      const displayName = rawName.normalize('NFKC').trim().replace(/\s+/gu, ' ');
      const key = displayName.toLocaleLowerCase(siteConfig.language);

      if (!postNames.has(key)) postNames.set(key, displayName);
    }

    for (const [key, displayName] of postNames) {
      const current = counts.get(key);
      counts.set(key, {
        displayName: current?.displayName ?? displayName,
        slug: resolveSlug(displayName),
        count: (current?.count ?? 0) + 1,
      });
    }
  }

  return [...counts.values()].sort((left, right) =>
    right.count - left.count ||
    left.displayName.localeCompare(right.displayName, siteConfig.language),
  );
}

export function getTagCounts<TPost extends PostRecord>(
  posts: readonly TPost[],
): TaxonomyCount[] {
  return getDerivedTaxonomyCounts(posts, (post) => post.data.tags);
}

export function getCategoryCounts<TPost extends PostRecord>(
  posts: readonly TPost[],
): TaxonomyCount[] {
  return getDerivedTaxonomyCounts(
    posts,
    (post) => [post.data.category],
    (displayName) => resolveTaxonomyEntry(displayName, categories).slug,
  );
}

export function createBlogSearchIndex<TPost extends PostRecord>(
  posts: readonly TPost[],
): SearchPost[] {
  return sortPosts(filterPublishedPosts(posts)).map((post) => ({
    id: post.id,
    slug: toArticleSlug(post.id),
    title: post.data.title,
    description: post.data.description,
    tags: [...post.data.tags],
    tagSlugs: getPostTagSlugs(post),
    pubDate: post.data.pubDate.toISOString(),
    readingTime: calculateReadingTime(post.body ?? '').label,
    category: post.data.category,
    categorySlug: getPostCategorySlug(post),
  }));
}

export function parseBlogSearchParams(
  params: URLSearchParams,
): BlogSearchState {
  const q = normalizeQuery(params.get('q'));
  const tag = params.get('tag') ?? undefined;
  const category = params.get('category') ?? undefined;
  const pageText = params.get('page');
  const page = pageText && /^\d+$/.test(pageText) ? Number(pageText) : 1;

  return {
    ...(q ? { q } : {}),
    ...(tag && isTaxonomySlug(tag) ? { tag } : {}),
    ...(category && isTaxonomySlug(category) ? { category } : {}),
    page: normalizePage(page),
  };
}

export function serializeBlogSearchParams(
  state: BlogSearchState,
): URLSearchParams {
  const params = new URLSearchParams();

  const q = normalizeQuery(state.q);

  if (q) {
    params.set('q', q);
  }

  if (state.tag && isTaxonomySlug(state.tag)) {
    params.set('tag', state.tag);
  }

  if (state.category && isTaxonomySlug(state.category)) {
    params.set('category', state.category);
  }

  const page = normalizePage(state.page);

  if (page > 1) {
    params.set('page', String(page));
  }

  return params;
}

const archiveDateFormatter = new Intl.DateTimeFormat(siteConfig.language, {
  timeZone: siteConfig.timeZone,
  year: 'numeric',
  month: 'numeric',
});

function getArchiveDateParts(date: Date): {
  year: string;
  month: string;
  label: string;
} {
  const parts = archiveDateFormatter.formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;

  if (!year || !month) {
    throw new TypeError(`Could not format archive date "${date.toISOString()}".`);
  }

  return { year, month, label: `${month}月` };
}

export function groupPostsByArchive<TPost extends PostRecord>(
  posts: readonly TPost[],
): ArchiveYear<TPost>[] {
  const publishedByDate = filterPublishedPosts(posts).sort((left, right) => {
    const dateDifference =
      right.data.pubDate.getTime() - left.data.pubDate.getTime();

    return dateDifference !== 0
      ? dateDifference
      : left.id.localeCompare(right.id, 'en');
  });
  const years = new Map<string, Map<string, ArchiveMonth<TPost>>>();

  for (const post of publishedByDate) {
    const { year, month, label } = getArchiveDateParts(post.data.pubDate);
    const months = years.get(year) ?? new Map<string, ArchiveMonth<TPost>>();
    const archiveMonth = months.get(month) ?? { month, label, posts: [] };

    archiveMonth.posts.push(post);
    months.set(month, archiveMonth);
    years.set(year, months);
  }

  return [...years.entries()].map(([year, months]) => ({
    year,
    months: [...months.values()],
  }));
}
