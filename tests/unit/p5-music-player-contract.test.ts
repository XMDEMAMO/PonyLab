import { access, readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

const projectRoot = new URL('../../', import.meta.url);
const read = (pathname: string) => readFile(new URL(pathname, projectRoot), 'utf8');
const exists = async (pathname: string) => {
  try {
    await access(new URL(pathname, projectRoot));
    return true;
  } catch {
    return false;
  }
};

describe('P5 global music player contract', () => {
  it('uses the supplied real track and discovers future audio files through typed playlist data', async () => {
    const playlist = await read('src/data/playlist.ts');

    await expect(
      Promise.all([
        exists('public/audio/seventeen-sheena-ringo.mp3'),
        exists('src/assets/music/seventeen-sheena-ringo-cover.jpg'),
      ]),
    ).resolves.toEqual([true, true]);
    await expect(
      Promise.all([
        exists('public/audio/cold-lab-signal.wav'),
        exists('public/audio/night-terminal-loop.wav'),
        exists('scripts/generate-demo-audio.ts'),
      ]),
    ).resolves.toEqual([false, false, false]);
    expect(playlist).toContain("title: '17'");
    expect(playlist).toContain("artist: '椎名林檎'");
    expect(playlist).toContain('discoverMusicPlaylist');
    expect(playlist).toContain('readdir(audioDirectory');
    expect(playlist).toContain("'.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'");
    expect(playlist).toContain('audio/${encodeURIComponent(fileName)}');
    expect(playlist).not.toContain('cold-lab-signal');
    expect(playlist).not.toContain('night-terminal-loop');
  });

  it('persists the complete requested state without enabling autoplay', async () => {
    const [player, types] = await Promise.all([
      read('src/components/global/GlobalMusicPlayer.astro'),
      read('src/types/music.ts'),
    ]);

    for (const field of ['trackIndex', 'currentTime', 'volume', 'muted', 'expanded']) {
      expect(types).toContain(`${field}:`);
      expect(player).toContain(field);
    }
    expect(player).toContain('data-music-dock-play');
    expect(player).toContain('data-music-mute');
    expect(player).toContain('data-music-queue');
    expect(player).toContain('data-music-panel');
    expect(player).toContain('data-music-track-duration');
    expect(player).toContain('music-player__vinyl');
    expect(player).toContain('<svg');
    expect(player).toContain('transition:persist="global-music-player"');
    expect(player.match(/<audio/g)).toHaveLength(1);
    expect(player).not.toContain('autoplay');
    expect(player).not.toMatch(/[▶◀◖⌃×]/u);
  });
});
