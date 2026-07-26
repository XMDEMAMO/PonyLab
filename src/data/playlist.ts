import seventeenCover from '../assets/music/seventeen-sheena-ringo-cover.jpg';
import type { MusicTrack } from '../types/music';
import { sitePaths } from '../utils/paths';

export const musicPlaylist = [
  {
    id: 'seventeen',
    title: '17',
    artist: '椎名林檎',
    cover: seventeenCover,
    coverAlt: '《17》封面',
    src: sitePaths.asset('audio/seventeen-sheena-ringo.mp3'),
    licenseNote: '用户提供的本地音乐文件。',
  },
] as const satisfies readonly MusicTrack[];
