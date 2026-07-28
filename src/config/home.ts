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

export interface TerminalTypingConfig {
  device: string;
  waiting: string;
  signal: string;
  source: string;
  receiving: string;
  messages: readonly {
    primary: string;
    translation: string;
  }[];
  delivered: string;
  timings: {
    idleMs: number;
    sourceDelayMs: number;
    signalHoldMs: number;
    receivingHoldMs: number;
    decodeDurationMs: number;
    deliveredHoldMs: number;
    displayHoldMs: number;
    scrambleFrameMs: number;
  };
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
    device: 'DEVICE // PONYLAB',
    waiting: 'AWAITING TRANSMISSION',
    signal: 'SIGNAL DETECTED',
    source: 'SOURCE : UNKNOWN',
    receiving: 'RECEIVING PRESCRIPT',
    messages: [
      {
        primary: 'Sleep for a total of 800 hours per day',
        translation: '致……请每日睡足八百小时',
      },
      {
        primary: 'Drink a liter of milk, warm up before you go play',
        translation: '喝下一升牛奶，运动前请热身',
      },
      {
        primary: 'Only eat, or write, or pull the trigger with your right hand',
        translation: '请在吃饭，写字，或扣下扳机时使用右手',
      },
      {
        primary: 'In 30 minutes find a groom or bride, bonus if brunette',
        translation: '在30分钟内找到一名伴侣，棕色头发为佳',
      },
      {
        primary: 'In 90 hours spill their insides, paint your room picturesque',
        translation: '90小时内挥洒他们的内脏，将房间粉刷一新',
      },
      {
        primary: 'In 400,000 meters, turn right',
        translation: '致……请在400,000米后右转',
      },
      {
        primary: 'Pick up a knife and stab a familiar warm body',
        translation: '捡起一把刀，刺入温暖而又熟悉的身体',
      },
      {
        primary: 'Do not go home until you finish reading the value of e',
        translation: '致……在读完自然常数e之前不要回家',
      },
    ],
    delivered: 'PRESCRIPT DELIVERED',
    timings: {
      idleMs: 1400,
      sourceDelayMs: 400,
      signalHoldMs: 500,
      receivingHoldMs: 500,
      decodeDurationMs: 2600,
      deliveredHoldMs: 1400,
      displayHoldMs: 10000,
      scrambleFrameMs: 58,
    },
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
