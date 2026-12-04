export type AmbientMode = 'home-stage-3' | 'blog' | 'projects' | 'about';

export type AmbientTone = 'primary' | 'secondary' | 'warm';

export interface AmbientParticle {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  depth: 0 | 1 | 2;
  tone: AmbientTone;
}

export interface AmbientPalette {
  primary: string;
  secondary: string;
  warm: string;
  ink: string;
  line: string;
  lineSecondary: string;
  lineStrength: number;
  gridStrength: number;
}

export interface AmbientState {
  width: number;
  height: number;
  time: number;
  delta: number;
  energy: number;
  scroll: number;
  smoothScroll: number;
  pointer: { x: number; y: number; active: boolean };
  smoothPointer: { x: number; y: number; active: number };
  focus: { x: number; y: number; active: boolean };
  smoothFocus: { x: number; y: number; active: number };
  particles: AmbientParticle[];
  nodes: AmbientParticle[];
  palette: AmbientPalette;
  reducedMotion: boolean;
}

export interface AmbientScene {
  mode: AmbientMode;
  fps: number;
  mobileFps: number;
  particles: number;
  nodes: number;
  draw: (context: CanvasRenderingContext2D, state: AmbientState) => void;
}
