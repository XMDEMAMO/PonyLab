import grandBlueHero from '../assets/hobbies/animes/碧蓝之海.webp';
import apocalypseHotelHero from '../assets/hobbies/animes/末日后酒店.webp';
import seitokaiYakuindomoHero from '../assets/hobbies/animes/妄想学生会.jpg';
import mushokuTenseiHero from '../assets/hobbies/animes/无职转生.webp';
import blackSoulsHero from '../assets/hobbies/games/black-souls-ii-hero.jpg';
import blackSoulsLogo from '../assets/hobbies/games/black-souls-ii-logo.png';
import isaacHero from '../assets/hobbies/games/the-binding-of-isaac-rebirth-hero.jpg';
import isaacLogo from '../assets/hobbies/games/the-binding-of-isaac-rebirth-logo.png';
import limbusHero from '../assets/hobbies/games/limbus-company-hero.jpg';
import limbusLogo from '../assets/hobbies/games/limbus-company-logo.png';
import ruinaHero from '../assets/hobbies/games/library-of-ruina-hero.jpg';
import ruinaLogo from '../assets/hobbies/games/library-of-ruina-logo.png';
import miliHero from '../assets/hobbies/music/Mili.webp';
import pMaruHero from '../assets/hobbies/music/Ｐ丸様。.jpeg';
import tomCardyHero from '../assets/hobbies/music/Tom Cardy.jpg';
import sheenaRingoHero from '../assets/hobbies/music/椎名林檎.jpg';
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
    description: 'FACE THE SIN, SAVE THE E.G.O',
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
    description: 'Oh, the book is strange\nLike clockwork orange',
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
    description: '心爱的少女不见了，得快点找到她才行',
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
    description: 'Isaac and his mother...',
  },
  {
    slug: 'grand-blue',
    type: 'anime',
    name: '碧蓝之海',
    hero: grandBlueHero,
    heroAlt: '《碧蓝之海》角色们在海面与游艇旁嬉闹',
    heroPosition: 'right center',
    description: '“为你的眼睛干杯”',
  },
  {
    slug: 'apocalypse-hotel',
    type: 'anime',
    name: '末日后酒店',
    hero: apocalypseHotelHero,
    heroAlt: '《末日后酒店》的机器人与酒店成员群像',
    heroPosition: 'right center',
    description: '最浪漫的科幻，最温情的末日',
  },
  {
    slug: 'seitokai-yakuindomo',
    type: 'anime',
    name: '妄想学生会',
    hero: seitokaiYakuindomoHero,
    heroAlt: '《妄想学生会》的学生会成员站在樱花校园中',
    heroPosition: 'right center',
    description: '豊かな教養·高貴·清純!',
  },
  {
    slug: 'mushoku-tensei',
    type: 'anime',
    name: '无职转生',
    hero: mushokuTenseiHero,
    heroAlt: '《无职转生》的角色们在温暖室内合影',
    heroPosition: 'right center',
    description: '我心中的异世界top1',
  },
  {
    slug: 'mili',
    type: 'music',
    name: 'Mili',
    hero: miliHero,
    heroAlt: 'Mili 的青色标志',
    heroPosition: 'center',
    description: 'Open the book\nTurn to page 617 -- *Scientific Witchery*',
  },
  {
    slug: 'tom-cardy',
    type: 'music',
    name: 'Tom Cardy',
    hero: tomCardyHero,
    heroAlt: 'Tom Cardy 站在两台合成器之间',
    heroPosition: 'center',
    description: 'H.Y.C.Y.BH',
  },
  {
    slug: 'sheena-ringo',
    type: 'music',
    name: '椎名林檎',
    hero: sheenaRingoHero,
    heroAlt: '椎名林檎与一只猫的红蓝色肖像',
    heroPosition: 'center',
    description: '苹果のQueen',
  },
  {
    slug: 'p-maru-sama',
    type: 'music',
    name: 'P丸様。',
    hero: pMaruHero,
    heroAlt: 'P丸様。的卡通角色手持麦克风',
    heroPosition: '70% center',
    description: '好吵的女人！',
  },
] as const satisfies readonly HobbyRecord[];
