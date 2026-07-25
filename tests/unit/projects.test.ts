import { describe, expect, it } from 'vitest';

import {
  filterProjects,
  getProjectCategoryCounts,
  groupProjectsByCategory,
  sortProjects,
} from '../../src/utils/projects';

const fixtures = [
  { slug: 'notes', category: '工具', order: 2, date: '2026-01-01' },
  { slug: 'ponylab', category: '网站', order: 1, date: '2026-07-25' },
  { slug: 'motion', category: '实验', order: 2, date: '2026-06-01' },
  { slug: 'archive', category: '网站', order: 2, date: '2025-12-01' },
] as const;

describe('project showcase utilities', () => {
  it('keeps empty project data safe for static rendering', () => {
    expect(filterProjects([], 'all')).toEqual([]);
    expect(getProjectCategoryCounts([])).toEqual([]);
    expect(groupProjectsByCategory([])).toEqual([]);
    expect(sortProjects([])).toEqual([]);
  });

  it('filters by an automatically derived category without mutating source data', () => {
    expect(filterProjects(fixtures, '网站').map((project) => project.slug)).toEqual([
      'ponylab',
      'archive',
    ]);
    expect(fixtures.map((project) => project.slug)).toEqual([
      'notes',
      'ponylab',
      'motion',
      'archive',
    ]);
  });

  it('automatically counts a previously unseen category', () => {
    const withNewCategory = [
      ...fixtures,
      { slug: 'research', category: 'Research Notes', order: 3 },
    ];

    expect(getProjectCategoryCounts(withNewCategory)).toContainEqual({
      category: 'Research Notes',
      slug: 'research-notes',
      count: 1,
    });
  });

  it('sorts by explicit order, then date descending, then name or slug', () => {
    const items = [
      { slug: 'zeta', name: 'Zeta', category: '实验', order: 2, date: '2026-01-01' },
      { slug: 'alpha', name: 'Alpha', category: '实验', order: 2, date: '2026-01-01' },
      { slug: 'newer', name: 'Newer', category: '实验', order: 2, date: '2026-07-01' },
      { slug: 'first', name: 'First', category: '实验', order: 1 },
    ];

    expect(sortProjects(items).map((project) => project.slug)).toEqual([
      'first',
      'newer',
      'alpha',
      'zeta',
    ]);
  });

  it('groups more than one desktop row without a fixed category list', () => {
    const manyProjects = Array.from({ length: 7 }, (_, index) => ({
      slug: `generated-${index + 1}`,
      name: `临时项目 ${index + 1}`,
      category: index === 6 ? '新分类' : '工具',
      order: index + 1,
    }));
    const groups = groupProjectsByCategory(manyProjects);

    expect(groups.map(({ category, projects }) => [category, projects.length])).toEqual([
      ['工具', 6],
      ['新分类', 1],
    ]);
  });
});
