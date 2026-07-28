import { color, drawComet, drawCrosshair, drawParticles, drawRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const homeStage3Scene: AmbientScene = {
  mode: 'home-stage-3',
  fps: 28,
  mobileFps: 20,
  particles: 56,
  nodes: 0,
  draw(context, state) {
    const pointerX = state.pointer.active ? state.pointer.x : state.width * 0.72;
    const pointerY = state.pointer.active ? state.pointer.y : state.height * 0.34;
    const parallax = state.pointer.active ? (state.pointer.x / state.width - 0.5) * 22 : 0;

    context.save();
    context.translate(parallax, (state.scroll % 240) * -0.025);
    drawRibbon(context, state, 0.24, state.height * 0.16, state.palette.line, 0.23, 1.1);
    drawRibbon(context, state, 0.41, state.height * 0.11, state.palette.lineSecondary, 0.17, 0.8);
    drawRibbon(context, state, 0.64, state.height * 0.18, state.palette.line, 0.16, 1.35);
    drawRibbon(context, state, 0.82, state.height * 0.08, state.palette.lineSecondary, 0.11, 0.7);
    drawParticles(context, state, state.particles, 0.45, true);
    drawComet(context, state, 0.17);

    context.beginPath();
    context.arc(pointerX, pointerY, Math.min(state.width, state.height) * 0.18, -0.5, 1.8);
    context.strokeStyle = color(
      state.palette.line,
      0.11 * state.energy * state.palette.lineStrength,
    );
    context.lineWidth = 1;
    context.stroke();
    drawCrosshair(context, state.width * 0.17, state.height * 0.72, 7, color(state.palette.lineSecondary, 0.24 * state.energy * state.palette.lineStrength));
    drawCrosshair(context, state.width * 0.84, state.height * 0.24, 4, color(state.palette.line, 0.2 * state.energy * state.palette.lineStrength));
    context.restore();
  },
};
