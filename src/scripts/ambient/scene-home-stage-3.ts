import { drawBokehMotes, drawSoftRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const homeStage3Scene: AmbientScene = {
  mode: 'home-stage-3',
  fps: 60,
  mobileFps: 45,
  particles: 38,
  nodes: 0,
  draw(context, state) {
    drawSoftRibbon(context, state, 0.24, state.height * 0.09, 0.28, state.palette.line, 0.24, 1.15, 0);
    drawSoftRibbon(context, state, 0.54, state.height * 0.075, -0.22, state.palette.lineSecondary, 0.19, 1.0, 1);
    drawSoftRibbon(context, state, 0.80, state.height * 0.085, 0.19, state.palette.line, 0.17, 1.05, 2);
    drawBokehMotes(context, state, state.particles, 1);
  },
};
