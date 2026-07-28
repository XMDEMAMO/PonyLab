export interface AboutConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  role: string;
  profileNoteLead: string;
  profileNote: string;
  fields: readonly { label: string; value: string }[];
  status: {
    eyebrow: string;
    title: string;
    description: string;
    items: readonly { label: string; value: string }[];
  };
  hobbies: {
    eyebrow: string;
    title: string;
    description: string;
  };
}

export const aboutConfig = {
  eyebrow: 'Personal profile',
  title: '关于我',
  subtitle: '软件工程本科在读，喜欢研究一些自己感兴趣的东西，目前正在探索未来的方向',
  role: '在读大学生，亚文化爱好者，（没有技术的）技术宅',
  profileNoteLead: '叫我XMDEMAMO吧',
  profileNote: '喜欢了解一些CS领域的知识，正在自学机器学习，制作这个网站只是想在网络上留下来点私人空间。',
  fields: [
    { label: 'Location', value: '蜘蛛巢大学' },
    { label: 'Base', value: 'PonyLab' },
    { label: 'Focus', value: '机器学习、Python、AI Agent' },
  ],
  status: {
    eyebrow: 'Current status',
    title: '当前状态',
    description: '混子大学生的近况存档。',
    items: [
      { label: '正在整理', value: '论日益火爆的成吉思鸡生意对兔子洞下十万里的白鲸的不良影响' },
      { label: '正在学习', value: '机器学习' },
      { label: '最近关注', value: 'meme、游戏、模型与动漫' },
    ],
  },
  hobbies: {
    eyebrow: 'Personal archive',
    title: '爱好展柜',
    description: '在游戏、动漫与音乐之间切换，从一张宽幅画面进入每项收藏。',
  },
} as const satisfies AboutConfig;
