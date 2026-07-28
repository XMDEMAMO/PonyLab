import { color, drawParticles, drawRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const aboutScene: AmbientScene = {
  mode: 'about',
  fps: 22,
  mobileFps: 18,
  particles: 22,
  nodes: 0,
  draw(context, state) {
    for (let x = 0; x < state.width; x += 96) {
      context.fillStyle = color(
        state.palette.line,
        0.04 * state.palette.lineStrength * state.palette.gridStrength,
      );
      context.fillRect(x, 0, 1, state.height);
    }
    for (let y = 0; y < state.height; y += 96) {
      context.fillStyle = color(
        state.palette.line,
        0.032 * state.palette.lineStrength * state.palette.gridStrength,
      );
      context.fillRect(0, y, state.width, 1);
    }

    drawRibbon(context, state, 0.33, state.height * 0.09, state.palette.lineSecondary, 0.1, 0.75);
    drawRibbon(context, state, 0.76, state.height * 0.12, state.palette.line, 0.09, 0.8);
    drawParticles(context, state, state.particles, 0.22, false);

    const focusX = state.focus.active ? state.focus.x : state.width * 0.38;
    const focusY = state.focus.active ? state.focus.y : state.height * 0.48;
    const pulse = state.reducedMotion ? 0 : Math.sin(state.time * 0.00085) * 12;
    const halo = context.createRadialGradient(focusX, focusY, 0, focusX, focusY, 180 + pulse);
    halo.addColorStop(0, color(state.palette.secondary, 0.065));
    halo.addColorStop(1, color(state.palette.secondary, 0));
    context.fillStyle = halo;
    context.fillRect(focusX - 220, focusY - 220, 440, 440);

    context.beginPath();
    context.arc(-24, state.height * 0.26, 160, -1.15, 1.05);
    context.arc(state.width + 28, state.height * 0.72, 210, 1.9, 4.25);
    context.strokeStyle = color(state.palette.line, 0.085 * state.palette.lineStrength);
    context.lineWidth = 0.8;
    context.stroke();
  },
};
