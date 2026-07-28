import authorAvatar from '../assets/brand/author-avatar.jpg';
import SiteLogo from '../assets/brand/site-logo.svg';
import type { ContactUrl } from '../utils/links';

export type SiteLanguage = 'zh-CN';

export interface NavigationItem {
  label: string;
  href: '/' | '/blog/' | '/projects/' | '/about/';
}

export interface SocialLink {
  label: string;
  href: ContactUrl | null;
  isPlaceholder: boolean;
}

export interface SiteConfig {
  name: string;
  description: string;
  language: SiteLanguage;
  timeZone: string;
  author: {
    name: string;
    identity: string;
    bio: string;
    avatar: ImageMetadata;
    avatarAlt: string;
  };
  logo: {
    component: typeof SiteLogo;
    alt: string;
  };
  socials: readonly SocialLink[];
  navigation: readonly NavigationItem[];
  footer: {
    copyrightName: string;
    note: string;
  };
}

export const siteConfig = {
  name: 'PonyLab',
  description: '这里会记录学习轨迹，顺便展示一些项目。一时兴起写的东西也会放在这里。',
  language: 'zh-CN',
  timeZone: 'Asia/Hong_Kong',
  author: {
    name: 'XMDEMAMO',
    identity: '混子大学生',
    bio: '软件工程本科在读，喜欢研究一些自己感兴趣的东西，目前正在探索未来的方向',
    avatar: authorAvatar,
    avatarAlt: 'XMDEMAMO 的头像',
  },
  logo: {
    component: SiteLogo,
    alt: 'PonyLab',
  },
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/XMDEMAMO',
      isPlaceholder: false,
    },
    {
      label: 'Email',
      href: 'mailto:XMDEMAMO@outlook.com',
      isPlaceholder: false,
    },
  ],
  navigation: [
    { label: '首页', href: '/' },
    { label: '博客', href: '/blog/' },
    { label: '项目', href: '/projects/' },
    { label: '关于', href: '/about/' },
  ],
  footer: {
    copyrightName: 'XMDEMAMO',
    note: 'Built with Astro.',
  },
} as const satisfies SiteConfig;
