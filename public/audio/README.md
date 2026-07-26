# PonyLab music library

Drop audio files into this directory. The player discovers them during the next
Astro build; no playlist or page template edit is required.

Recommended file name:

```text
Artist - Track title.mp3
```

Supported audio formats: `.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`.

An optional cover can be placed in `public/audio/covers/` with the same base
file name. Supported cover formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`.
For example:

```text
public/audio/Artist - Track title.mp3
public/audio/covers/Artist - Track title.webp
```

If no matching cover exists, PonyLab uses the default Pony Radio artwork.
