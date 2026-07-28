import type {
  ProjectRecord,
  ProjectStatus,
} from '../types/showcase';

export const projectStatusMeta = {
  active: { label: '持续迭代', tone: 'active' },
  complete: { label: '已完成', tone: 'complete' },
  concept: { label: '概念阶段', tone: 'concept' },
  paused: { label: '暂时搁置', tone: 'paused' },
} as const satisfies Record<ProjectStatus, { label: string; tone: string }>;

export const projects = [
  {
    slug: 'ponylab',
    name: 'PonyLab',
    description: '以 Astro 构建的个人实验室，用于整理技术文章、项目实践与兴趣档案。',
    status: 'active',
    category: '网站',
    stack: ['Astro', 'TypeScript', 'CSS'],
    github: 'https://github.com/XMDEMAMO/PonyLab',
    demo: 'https://xmdemamo.github.io/PonyLab/',
    order: 1,
    date: '2026-07-25',
  },
  {
    slug: 'learning-notes',
    name: '学习笔记',
    description: '随缘更新的学习笔记',
    status: 'active',
    category: '学习',
    stack: ['Obsidian'],
    github: 'https://github.com/XMDEMAMO/learning_notes',
    demo: null,
    order: 2,
  },
] as const satisfies readonly ProjectRecord[];
