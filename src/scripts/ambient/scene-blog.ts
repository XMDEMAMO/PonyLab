import { color, drawComet, drawParticles, drawRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const blogScene: AmbientScene = {
  mode: 'blog',
  fps: 26,
  mobileFps: 19,
  particles: 42,
  nodes: 0,
  draw(context, state) {
    const shift = state.pointer.active ? (state.pointer.x / state.width - 0.5) * 12 : 0;
    context.save();
    context.translate(shift, 0);
    for (let index = 0; index < 7; index += 1) {
      const x = state.width * (0.08 + index * 0.15);
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, state.height);
      context.strokeStyle = color(
        state.palette.line,
        (index % 3 === 0 ? 0.075 : 0.035) * state.palette.lineStrength,
      );
      context.lineWidth = index % 3 === 0 ? 0.8 : 0.5;
      context.stroke();
    }
    drawRibbon(context, state, 0.28, state.height * 0.12, state.palette.line, 0.14, 0.85);
    drawRibbon(context, state, 0.57, state.height * 0.1, state.palette.lineSecondary, 0.11, 0.75);
    drawRibbon(context, state, 0.8, state.height * 0.08, state.palette.line, 0.09, 0.7);
    drawParticles(context, state, state.particles, 0.3, true);
    drawComet(context, state, 0.62);

    const scanY = state.reducedMotion ? state.height * 0.44 : (state.time * 0.018) % state.height;
    const scanGradient = context.createLinearGradient(0, scanY, state.width, scanY);
    scanGradient.addColorStop(0, color(state.palette.line, 0));
    scanGradient.addColorStop(0.45, color(state.palette.line, 0.11 * state.palette.lineStrength));
    scanGradient.addColorStop(1, color(state.palette.line, 0));
    context.fillStyle = scanGradient;
    context.fillRect(0, scanY, state.width, 1);

    context.restore();
  },
};
