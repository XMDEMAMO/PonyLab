export type AmbientMode = 'home-stage-3' | 'blog' | 'projects' | 'about';

export interface AmbientParticle {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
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
  pointer: { x: number; y: number; active: boolean };
  focus: { x: number; y: number; active: boolean };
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
