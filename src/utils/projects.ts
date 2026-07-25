import { toTaxonomySlug } from '../config/taxonomy';

export interface ProjectFilterItem {
  category: string;
}

export interface ProjectSortItem extends ProjectFilterItem {
  order?: number;
  date?: string;
  name?: string;
  slug?: string;
}

export interface ProjectCategoryCount {
  category: string;
  slug: string;
  count: number;
}

export interface ProjectCategoryGroup<TProject extends ProjectFilterItem> {
  category: string;
  slug: string;
  projects: TProject[];
}

const normalizeCategory = (category: string) =>
  category.normalize('NFKC').trim().replace(/\s+/gu, ' ');

const categoryKey = (category: string) =>
  normalizeCategory(category).toLocaleLowerCase('zh-CN');

export function filterProjects<TProject extends ProjectFilterItem>(
  projects: readonly TProject[],
  category: 'all' | string,
): TProject[] {
  if (category === 'all') return [...projects];
  const target = categoryKey(category);

  return projects.filter((project) => categoryKey(project.category) === target);
}

export function getProjectCategoryCounts<TProject extends ProjectFilterItem>(
  projects: readonly TProject[],
): ProjectCategoryCount[] {
  const counts = new Map<string, ProjectCategoryCount>();

  for (const project of projects) {
    const category = normalizeCategory(project.category);
    const key = categoryKey(category);
    const current = counts.get(key);

    counts.set(key, {
      category: current?.category ?? category,
      slug: current?.slug ?? toTaxonomySlug(category),
      count: (current?.count ?? 0) + 1,
    });
  }

  return [...counts.values()];
}

function parseProjectDate(value: string | undefined): number {
  if (!value) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
}

export function sortProjects<TProject extends ProjectSortItem>(
  projects: readonly TProject[],
): TProject[] {
  return [...projects].sort((left, right) => {
    const orderDifference =
      (left.order ?? Number.POSITIVE_INFINITY) -
      (right.order ?? Number.POSITIVE_INFINITY);
    if (orderDifference !== 0) return orderDifference;

    const dateDifference = parseProjectDate(right.date) - parseProjectDate(left.date);
    if (dateDifference !== 0) return dateDifference;

    const leftName = left.name ?? left.slug ?? '';
    const rightName = right.name ?? right.slug ?? '';
    return leftName.localeCompare(rightName, 'zh-CN');
  });
}

export function groupProjectsByCategory<TProject extends ProjectSortItem>(
  projects: readonly TProject[],
): ProjectCategoryGroup<TProject>[] {
  const groups = new Map<string, ProjectCategoryGroup<TProject>>();

  for (const project of sortProjects(projects)) {
    const category = normalizeCategory(project.category);
    const key = categoryKey(category);
    const group = groups.get(key) ?? {
      category,
      slug: toTaxonomySlug(category),
      projects: [],
    };

    group.projects.push(project);
    groups.set(key, group);
  }

  return [...groups.values()];
}
