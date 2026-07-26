import { readdir } from 'node:fs/promises';
import { extname, join, parse } from 'node:path';

import defaultCover from '../assets/music/default-radio-cover.svg';
import seventeenCover from '../assets/music/seventeen-sheena-ringo-cover.jpg';
import type { MusicTrack } from '../types/music';
import { sitePaths } from '../utils/paths';

const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac']);
const COVER_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif'] as const;
const publicAudioDirectory = join(process.cwd(), 'public', 'audio');

interface TrackMetadataOverride {
  id: string;
  title: string;
  artist: string;
  cover: ImageMetadata;
  coverAlt: string;
  licenseNote: string;
}

const metadataOverrides: Record<string, TrackMetadataOverride> = {
  'seventeen-sheena-ringo.mp3': {
    id: 'seventeen',
    title: '17',
    artist: '椎名林檎',
    cover: seventeenCover,
    coverAlt: '《17》封面',
    licenseNote: '用户提供的本地音乐文件。',
  },
};

function createTrackId(fileName: string): string {
  const stem = parse(fileName).name.normalize('NFKC').toLocaleLowerCase('zh-CN');
  const slug = stem
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `track-${Array.from(fileName).reduce((hash, char) => ((hash * 31) + (char.codePointAt(0) ?? 0)) >>> 0, 0).toString(36)}`;
}

function deriveTrackCopy(fileName: string): Pick<MusicTrack, 'title' | 'artist'> {
  const stem = parse(fileName).name.replaceAll('_', ' ').trim();
  const [artist, ...titleParts] = stem.split(/\s+-\s+/);

  if (artist && titleParts.length > 0) {
    return { artist, title: titleParts.join(' - ') };
  }

  return {
    artist: 'PonyLab Radio',
    title: stem.replace(/\s+/g, ' ') || 'Untitled Track',
  };
}

async function discoverCoverSource(
  audioDirectory: string,
  fileName: string,
): Promise<string | undefined> {
  const coverDirectory = join(audioDirectory, 'covers');
  const stem = parse(fileName).name;

  try {
    const covers = await readdir(coverDirectory, { withFileTypes: true });
    const match = covers.find((entry) =>
      entry.isFile()
      && parse(entry.name).name === stem
      && COVER_EXTENSIONS.includes(extname(entry.name).toLocaleLowerCase('en-US') as typeof COVER_EXTENSIONS[number]),
    );

    return match
      ? sitePaths.asset(`audio/covers/${encodeURIComponent(match.name)}`)
      : undefined;
  } catch {
    return undefined;
  }
}

export async function discoverMusicPlaylist(
  audioDirectory = publicAudioDirectory,
): Promise<MusicTrack[]> {
  const entries = await readdir(audioDirectory, { withFileTypes: true });
  const fileNames = entries
    .filter((entry) => entry.isFile() && AUDIO_EXTENSIONS.has(extname(entry.name).toLocaleLowerCase('en-US')))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, 'zh-CN', { numeric: true, sensitivity: 'base' }));

  return Promise.all(fileNames.map(async (fileName) => {
    const override = metadataOverrides[fileName];
    const derived = deriveTrackCopy(fileName);
    const discoveredCover = await discoverCoverSource(audioDirectory, fileName);

    return {
      id: override?.id ?? createTrackId(fileName),
      fileName,
      title: override?.title ?? derived.title,
      artist: override?.artist ?? derived.artist,
      cover: override?.cover ?? (discoveredCover ? undefined : defaultCover),
      coverSrc: discoveredCover,
      coverAlt: override?.coverAlt ?? `${derived.title} 专辑封面`,
      src: sitePaths.asset(`audio/${encodeURIComponent(fileName)}`),
      licenseNote: override?.licenseNote ?? '放置于 public/audio 的本地音乐文件。',
    } satisfies MusicTrack;
  }));
}

export const musicDirectory = join('public', 'audio');
