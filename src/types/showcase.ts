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

export type HobbyType = 'works' | 'characters' | 'games' | 'anime';

export interface HobbyRecord {
  slug: string;
  type: HobbyType;
  name: string;
  image: ImageMetadata;
  imageAlt: string;
  summary: string;
  objectPosition?: string;
  isPlaceholder?: boolean;
}
import type { HttpUrl } from '../utils/links';
