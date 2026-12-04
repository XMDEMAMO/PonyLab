import { drawBokehMotes, drawSoftRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const blogScene: AmbientScene = {
  mode: 'blog',
  fps: 60,
  mobileFps: 45,
  particles: 32,
  nodes: 0,
  draw(context, state) {
    drawSoftRibbon(context, state, 0.26, state.height * 0.08, 0.24, state.palette.line, 0.22, 1.05, 0);
    drawSoftRibbon(context, state, 0.58, state.height * 0.068, -0.2, state.palette.lineSecondary, 0.18, 0.95, 1);
    drawSoftRibbon(context, state, 0.83, state.height * 0.06, 0.17, state.palette.line, 0.14, 0.9, 2);
    drawBokehMotes(context, state, state.particles, 0.92);
  },
};
