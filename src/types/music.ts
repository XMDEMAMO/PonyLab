export interface MusicTrack {
  id: string;
  fileName: string;
  title: string;
  artist: string;
  cover?: ImageMetadata;
  coverSrc?: string;
  coverAlt: string;
  src: string;
  licenseNote: string;
}

export interface PersistedMusicState {
  trackIndex: number;
  currentTime: number;
  volume: number;
  muted: boolean;
  expanded: boolean;
}
