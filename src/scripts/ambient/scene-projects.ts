import { drawBokehMotes, drawSoftHalo, drawSoftRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const projectsScene: AmbientScene = {
  mode: 'projects',
  fps: 60,
  mobileFps: 45,
  particles: 30,
  nodes: 0,
  draw(context, state) {
    drawSoftRibbon(context, state, 0.22, state.height * 0.085, 0.26, state.palette.line, 0.22, 1.05, 0);
    drawSoftRibbon(context, state, 0.72, state.height * 0.075, -0.21, state.palette.lineSecondary, 0.18, 1.0, 1);
    drawBokehMotes(context, state, state.particles, 0.95);

    if (state.smoothFocus.active > 0.01) {
      drawSoftHalo(
        context,
        state.smoothFocus.x,
        state.smoothFocus.y,
        210,
        state.palette.secondary,
        0.09 * state.smoothFocus.active * state.palette.lineStrength,
      );
    }
  },
};
