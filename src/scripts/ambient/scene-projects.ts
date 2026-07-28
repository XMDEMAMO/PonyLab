import { color, drawComet, drawParticles, drawRibbon } from './scene-common';
import type { AmbientScene } from './types';

export const projectsScene: AmbientScene = {
  mode: 'projects',
  fps: 30,
  mobileFps: 22,
  particles: 34,
  nodes: 28,
  draw(context, state) {
    const targetX = state.focus.active ? state.focus.x : state.width * 0.7;
    const targetY = state.focus.active ? state.focus.y : state.height * 0.42;
    const points = state.nodes.map((node) => {
      const baseX = node.x * state.width + Math.sin(state.time * 0.00018 + node.phase) * 18;
      const baseY = node.y * state.height + Math.cos(state.time * 0.00015 + node.phase) * 14;
      if (!state.focus.active) return { x: baseX, y: baseY, size: node.size };
      const distance = Math.hypot(baseX - targetX, baseY - targetY);
      const pull = Math.max(0, 1 - distance / 360) * 0.14;
      return {
        x: baseX + (targetX - baseX) * pull,
        y: baseY + (targetY - baseY) * pull,
        size: node.size,
      };
    });

    for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        const distance = Math.hypot(points[first].x - points[second].x, points[first].y - points[second].y);
        if (distance > 170) continue;
        context.beginPath();
        context.moveTo(points[first].x, points[first].y);
        context.lineTo(points[second].x, points[second].y);
        context.strokeStyle = color(
          state.palette.line,
          (1 - distance / 170)
            * (state.focus.active ? 0.16 : 0.085)
            * state.palette.lineStrength,
        );
        context.lineWidth = 0.65;
        context.stroke();
      }
    }

    for (const point of points) {
      context.beginPath();
      context.arc(point.x, point.y, point.size + (state.focus.active ? 0.45 : 0), 0, Math.PI * 2);
      context.fillStyle = color(state.palette.secondary, state.focus.active ? 0.38 : 0.24);
      context.fill();
    }

    drawRibbon(context, state, 0.2, state.height * 0.13, state.palette.line, 0.14, 0.8);
    drawRibbon(context, state, 0.7, state.height * 0.16, state.palette.lineSecondary, 0.12, 0.9);
    drawParticles(context, state, state.particles, 0.3, true);
    drawComet(context, state, 0.36);

    const radius = 44 + Math.sin(state.time * 0.001) * 5;
    context.beginPath();
    context.arc(targetX, targetY, radius, -0.8, 2.5);
    context.strokeStyle = color(
      state.palette.lineSecondary,
      (state.focus.active ? 0.27 : 0.1) * state.palette.lineStrength,
    );
    context.lineWidth = 1;
    context.stroke();
    context.beginPath();
    context.arc(targetX, targetY, radius + 18, state.time * 0.0002, state.time * 0.0002 + 1.35);
    context.strokeStyle = color(
      state.palette.line,
      (state.focus.active ? 0.22 : 0.08) * state.palette.lineStrength,
    );
    context.stroke();
  },
};
