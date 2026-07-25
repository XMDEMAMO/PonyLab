export interface AboutConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  role: string;
  profileNote: string;
  fields: readonly { label: string; value: string }[];
  status: {
    eyebrow: string;
    title: string;
    description: string;
    items: readonly { label: string; value: string }[];
  };
  timeline: {
    eyebrow: string;
    title: string;
    description: string;
    items: readonly { year: string; title: string; description: string }[];
  };
  hobbies: {
    eyebrow: string;
    title: string;
    description: string;
  };
}

export const aboutConfig = {
  eyebrow: 'Identity / Profile',
  title: '关于我',
  subtitle: '这里放一份简短、可替换的个人说明，以及此刻正在关注的事情。',
  role: '身份信息待填写',
  profileNote: '更完整的个人介绍待填写；后续只修改配置，不需要调整页面结构。',
  fields: [
    { label: 'Location', value: '所在地待填写' },
    { label: 'Base', value: 'PonyLab' },
    { label: 'Focus', value: 'Astro / UE5 / Python' },
    { label: 'Link', value: 'GitHub · Bilibili' },
  ],
  status: {
    eyebrow: 'Status / Now',
    title: '当前状态',
    description: '把此刻的学习与创作状态保留成一条轻量记录，而不是技能百分比。',
    items: [
      { label: '正在整理', value: 'PonyLab 内容与页面' },
      { label: '正在学习', value: '学习主题待填写' },
      { label: '最近关注', value: '关注内容待填写' },
    ],
  },
  timeline: {
    eyebrow: 'Archive / Timeline',
    title: '时间线',
    description: '用简短记录串起学习、创作与 PonyLab 的持续变化。',
    items: [
      { year: '2026', title: '整理 PonyLab', description: '重新梳理内容结构、页面节奏与个人档案。' },
      { year: '2025', title: '持续学习与创作', description: '学习主题、作品与阶段记录待继续补充。' },
      { year: 'Now', title: '保持更新', description: '把小型实验与兴趣收进同一个长期档案。' },
    ],
  },
  hobbies: {
    eyebrow: 'Personal archive',
    title: '爱好展柜',
    description: '作品、角色、游戏与番剧统一陈列；正式图片与文字可按数据文件逐项替换。',
  },
} as const satisfies AboutConfig;
