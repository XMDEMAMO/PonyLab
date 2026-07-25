import heroSceneDark from '../assets/home/home-hero-scene-dark.jpg';
import heroSceneLight from '../assets/home/home-hero-scene-light.png';

export interface HomeHeroSceneConfig {
  src: ImageMetadata;
  alt: string;
  desktopObjectPosition: `${number}% ${number}%`;
  mobileObjectPosition: `${number}% ${number}%`;
  desktopCrop: {
    top: `${number}%`;
    bottom: `${number}%`;
  };
  mobileCrop: {
    top: `${number}%`;
    bottom: `${number}%`;
  };
  maskStrength: number;
}

export interface TerminalSessionConfig {
  command: string;
  output: string;
}

export interface TerminalTypingConfig {
  prompt: string;
  sessions: readonly TerminalSessionConfig[];
  characterIntervalMs: number;
  outputDelayMs: number;
  sessionHoldMs: number;
  transitionMs: number;
}

export interface HomeConfig {
  eyebrow: string;
  title: string;
  titleLines: readonly string[];
  subtitle: string;
  terminal: TerminalTypingConfig;
  latestPostCount: number;
  heroScenes: {
    light: HomeHeroSceneConfig;
    dark: HomeHeroSceneConfig;
  };
  profile: {
    statusLabel: string;
    statusText: string;
    actionLabel: string;
    actionHref: '/about/';
  };
  latestPosts: {
    eyebrow: string;
    title: string;
    description: string;
    emptyMessage: string;
    actionLabel: string;
    actionHref: '/blog/';
  };
  pageLinks: readonly {
    label: string;
    title: string;
    description: string;
    href: '/blog/' | '/projects/' | '/about/';
  }[];
}

export const homeConfig = {
  eyebrow: 'Personal laboratory · 2026',
  title: 'PonyLab',
  titleLines: ['Pony', 'Lab'],
  subtitle: '在冷雾与代码之间，记录技术学习、项目实践与个人兴趣。',
  terminal: {
    prompt: 'ponylab:~$',
    sessions: [
      {
        command: 'whoami',
        output: 'Developer · Learner · Dreamer',
      },
      {
        command: 'cat current-focus.txt',
        output: 'Astro · TypeScript · Frontend',
      },
      {
        command: 'echo $STATUS',
        output: '记录代码，也记录生活。',
      },
    ],
    characterIntervalMs: 42,
    outputDelayMs: 180,
    sessionHoldMs: 1800,
    transitionMs: 260,
  },
  latestPostCount: 4,
  heroScenes: {
    light: {
      src: heroSceneLight,
      alt: '两位人物站在冷青色植物之间的日间主题插画',
      desktopObjectPosition: '0% 50%',
      mobileObjectPosition: '48% 54%',
      desktopCrop: { top: '0%', bottom: '0%' },
      mobileCrop: { top: '0%', bottom: '0%' },
      maskStrength: 0.24,
    },
    dark: {
      src: heroSceneDark,
      alt: '带有光环、翅膀和向日葵人物的夜间城市主题插画',
      desktopObjectPosition: '50% 48%',
      mobileObjectPosition: '43% 46%',
      desktopCrop: { top: '11%', bottom: '10%' },
      mobileCrop: { top: '6%', bottom: '5%' },
      maskStrength: 0.78,
    },
  },
  profile: {
    statusLabel: '当前状态',
    statusText: '个人状态待填写 · 正在整理 PonyLab',
    actionLabel: '了解更多',
    actionHref: '/about/',
  },
  latestPosts: {
    eyebrow: 'Notebook / Recent',
    title: '最近更新',
    description: '最新几篇记录，按置顶与发布时间自动整理。',
    emptyMessage: '当前还没有已发布文章。',
    actionLabel: '查看完整博客',
    actionHref: '/blog/',
  },
  pageLinks: [
    {
      label: 'ARTICLES',
      title: '文章',
      description: '浏览归档、分类和标签。',
      href: '/blog/',
    },
    {
      label: 'PROJECTS',
      title: '项目',
      description: '查看正在实践与维护的项目。',
      href: '/projects/',
    },
    {
      label: 'PROFILE',
      title: '关于',
      description: '认识站点背后的记录者。',
      href: '/about/',
    },
  ],
} as const satisfies HomeConfig;
