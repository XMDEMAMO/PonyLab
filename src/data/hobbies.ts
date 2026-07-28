import blackSoulsHero from '../assets/hobbies/games/black-souls-ii-hero.jpg';
import blackSoulsLogo from '../assets/hobbies/games/black-souls-ii-logo.png';
import isaacHero from '../assets/hobbies/games/the-binding-of-isaac-rebirth-hero.jpg';
import isaacLogo from '../assets/hobbies/games/the-binding-of-isaac-rebirth-logo.png';
import limbusHero from '../assets/hobbies/games/limbus-company-hero.jpg';
import limbusLogo from '../assets/hobbies/games/limbus-company-logo.png';
import ruinaHero from '../assets/hobbies/games/library-of-ruina-hero.jpg';
import ruinaLogo from '../assets/hobbies/games/library-of-ruina-logo.png';
import defaultCover from '../assets/placeholders/default-cover.jpg';
import type { HobbyRecord, HobbyType } from '../types/showcase';

export const hobbyTypeMeta = {
  games: {
    label: '游戏',
    eyebrow: 'Games / 01',
    description: '会反复回到的游戏与互动世界。',
  },
  anime: {
    label: '动漫',
    eyebrow: 'Anime / 02',
    description: '想放进档案里反复回看的动画与片段。',
  },
  music: {
    label: '音乐',
    eyebrow: 'Music / 03',
    description: '陪伴工作、阅读与夜晚的声音收藏。',
  },
} as const satisfies Record<
  HobbyType,
  { label: string; eyebrow: string; description: string }
>;

export const hobbies = [
  {
    slug: 'limbus-company',
    type: 'games',
    name: 'Limbus Company',
    hero: limbusHero,
    logo: limbusLogo,
    heroAlt: 'Limbus Company 中穿行于霓虹城市的巴士内部场景',
    logoAlt: 'Limbus Company 标志',
    heroPosition: '50% 50%',
    logoPosition: 'left bottom',
    description: '在都市的残酷规则与十二名罪人的旅途中，追索破碎的过去。',
    tags: ['回合制 RPG', '都市奇幻', 'Project Moon'],
  },
  {
    slug: 'library-of-ruina',
    type: 'games',
    name: 'Library of Ruina',
    hero: ruinaHero,
    logo: ruinaLogo,
    heroAlt: 'Library of Ruina 中被书架与烛光环绕的图书馆大厅',
    logoAlt: 'Library of Ruina 标志',
    heroPosition: '50% 50%',
    logoPosition: 'left bottom',
    description: '以书页收纳来宾的故事，在层层舞台中阅读这座都市。',
    tags: ['卡牌策略', '剧情驱动', 'Project Moon'],
  },
  {
    slug: 'black-souls-ii',
    type: 'games',
    name: 'BLACK SOULS II',
    hero: blackSoulsHero,
    logo: blackSoulsLogo,
    heroAlt: 'BLACK SOULS II 手绘风格的黑暗童话群像',
    logoAlt: 'BLACK SOULS II 标志',
    heroPosition: '54% 48%',
    logoPosition: 'left bottom',
    description: '童话意象在迷雾中扭曲，选择与探索共同拼出隐秘的真相。',
    tags: ['黑暗童话', '探索', '角色扮演'],
  },
  {
    slug: 'the-binding-of-isaac-rebirth',
    type: 'games',
    name: 'The Binding of Isaac: Rebirth',
    hero: isaacHero,
    logo: isaacLogo,
    heroAlt: 'The Binding of Isaac: Rebirth 中围绕 Isaac 的怪物群像',
    logoAlt: 'The Binding of Isaac: Rebirth 标志',
    heroPosition: '50% 50%',
    logoPosition: 'left bottom',
    description: '一次次深入地下室，在随机组合与失败重来中寻找新的可能。',
    tags: ['Roguelike', '动作', '高重玩性'],
  },
  {
    slug: 'anime-placeholder-01',
    type: 'anime',
    name: '动漫条目待填写 01',
    hero: defaultCover,
    heroAlt: '动漫 Hero 素材待替换，当前使用通用占位插画',
    heroPosition: '50% 50%',
    description: '补充一句最能说明你为什么喜欢这部作品的话。',
    tags: ['待补充'],
    isPlaceholder: true,
  },
  {
    slug: 'anime-placeholder-02',
    type: 'anime',
    name: '动漫条目待填写 02',
    hero: defaultCover,
    heroAlt: '动漫 Hero 素材待替换，当前使用通用占位插画',
    heroPosition: '42% 50%',
    description: '补充一句最能说明你为什么喜欢这部作品的话。',
    isPlaceholder: true,
  },
  {
    slug: 'anime-placeholder-03',
    type: 'anime',
    name: '动漫条目待填写 03',
    hero: defaultCover,
    heroAlt: '动漫 Hero 素材待替换，当前使用通用占位插画',
    heroPosition: '64% 50%',
    description: '补充一句最能说明你为什么喜欢这部作品的话。',
    isPlaceholder: true,
  },
  {
    slug: 'music-placeholder-01',
    type: 'music',
    name: '音乐条目待填写 01',
    hero: defaultCover,
    heroAlt: '音乐 Hero 素材待替换，当前使用通用占位插画',
    heroPosition: '36% 50%',
    description: '补充这张专辑、音乐人或单曲与你的关联。',
    tags: ['待补充'],
    isPlaceholder: true,
  },
  {
    slug: 'music-placeholder-02',
    type: 'music',
    name: '音乐条目待填写 02',
    hero: defaultCover,
    heroAlt: '音乐 Hero 素材待替换，当前使用通用占位插画',
    heroPosition: '68% 50%',
    description: '补充这张专辑、音乐人或单曲与你的关联。',
    isPlaceholder: true,
  },
] as const satisfies readonly HobbyRecord[];
