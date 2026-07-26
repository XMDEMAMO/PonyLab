import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { discoverMusicPlaylist } from '../../src/data/playlist';

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe('music playlist discovery', () => {
  it('adds new audio, metadata and matching covers without changing a page template', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'ponylab-playlist-'));
    temporaryDirectories.push(directory);
    await mkdir(join(directory, 'covers'));
    await Promise.all([
      writeFile(join(directory, 'Arcade - New Signal.mp3'), ''),
      writeFile(join(directory, 'Ambient_Test.wav'), ''),
      writeFile(join(directory, 'notes.txt'), ''),
      writeFile(join(directory, 'covers', 'Arcade - New Signal.webp'), ''),
    ]);

    const tracks = await discoverMusicPlaylist(directory);

    expect(tracks).toHaveLength(2);
    expect(tracks.map((track) => track.fileName)).toEqual(['Ambient_Test.wav', 'Arcade - New Signal.mp3']);
    expect(tracks.find((track) => track.fileName.startsWith('Arcade'))).toMatchObject({
      artist: 'Arcade',
      title: 'New Signal',
      coverSrc: expect.stringContaining('Arcade%20-%20New%20Signal.webp'),
    });
    expect(tracks.find((track) => track.fileName.startsWith('Ambient'))).toMatchObject({
      artist: 'PonyLab Radio',
      title: 'Ambient Test',
    });
  });
});
