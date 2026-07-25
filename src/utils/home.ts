import type { PostRecord } from '../types/content';
import { siteConfig } from '../config/site';
import { filterPublishedPosts, sortPosts } from './posts';
import { getTagCounts } from './blog';

export interface HomePostStats {
  postCount: number;
  tagCount: number;
}

export function selectHomePosts<TPost extends PostRecord>(
  posts: readonly TPost[],
  limit: number,
): TPost[] {
  if (!Number.isInteger(limit) || limit < 0) {
    throw new TypeError('Homepage post limit must be a non-negative integer.');
  }

  return sortPosts(filterPublishedPosts(posts)).slice(0, limit);
}

export function getHomePostStats(
  posts: readonly PostRecord[],
): HomePostStats {
  const publishedPosts = filterPublishedPosts(posts);
  return {
    postCount: publishedPosts.length,
    tagCount: getTagCounts(publishedPosts).length,
  };
}

const homeYearFormatter = new Intl.DateTimeFormat('en', {
  timeZone: siteConfig.timeZone,
  year: 'numeric',
});

export function getHomeLatestYear(
  posts: readonly PostRecord[],
): number | null {
  const firstPost = posts[0];

  return firstPost
    ? Number(homeYearFormatter.format(firstPost.data.pubDate))
    : null;
}
