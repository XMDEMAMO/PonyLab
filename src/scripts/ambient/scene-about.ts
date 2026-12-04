import { drawBokehMotes, drawSoftHalo, drawSoftRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const aboutScene: AmbientScene = {
  mode: 'about',
  fps: 60,
  mobileFps: 45,
  particles: 24,
  nodes: 0,
  draw(context, state) {
    drawSoftRibbon(context, state, 0.30, state.height * 0.072, 0.2, state.palette.lineSecondary, 0.17, 0.95, 0);
    drawSoftRibbon(context, state, 0.76, state.height * 0.082, -0.18, state.palette.line, 0.16, 0.95, 1);
    drawBokehMotes(context, state, state.particles, 0.82);

    const pulse = state.reducedMotion ? 0 : Math.sin(state.time * 0.00085) * 14;
    const focusX = state.smoothFocus.active > 0.01 ? state.smoothFocus.x : state.width * 0.38;
    const focusY = state.smoothFocus.active > 0.01 ? state.smoothFocus.y : state.height * 0.48;
    drawSoftHalo(
      context,
      focusX,
      focusY,
      195 + pulse,
      state.palette.secondary,
      0.075 * state.palette.lineStrength,
    );
  },
};
