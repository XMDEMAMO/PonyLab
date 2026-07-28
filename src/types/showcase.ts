export type ProjectStatus = 'active' | 'complete' | 'concept' | 'paused';

export interface ProjectRecord {
  slug: string;
  name: string;
  description: string;
  status: ProjectStatus;
  category: string;
  stack: readonly string[];
  github: HttpUrl | null;
  demo: HttpUrl | null;
  order: number;
  date?: string;
  isPlaceholder?: boolean;
}

export type HobbyType = 'games' | 'anime' | 'music';

export interface HobbyRecord {
  slug: string;
  type: HobbyType;
  name: string;
  hero: ImageMetadata;
  logo?: ImageMetadata;
  heroAlt: string;
  logoAlt?: string;
  heroPosition: string;
  logoPosition?: string;
  description: string;
  tags?: readonly string[];
  isPlaceholder?: boolean;
}
import type { HttpUrl } from '../utils/links';
