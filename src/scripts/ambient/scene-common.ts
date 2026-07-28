import type { AmbientParticle, AmbientState } from './types';

export function color(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const expanded = value.length === 3
    ? value.split('').map((character) => character + character).join('')
    : value;
  const number = Number.parseInt(expanded, 16);
  return `rgb(${(number >> 16) & 255} ${(number >> 8) & 255} ${number & 255} / ${alpha})`;
}

export function drawRibbon(
  context: CanvasRenderingContext2D,
  state: AmbientState,
  offset: number,
  amplitude: number,
  stroke: string,
  alpha: number,
  width = 1,
): void {
  const drift = state.reducedMotion ? 0 : Math.sin(state.time * 0.00012 + offset) * state.width * 0.035;
  const baseY = state.height * offset + drift;
  context.beginPath();
  context.moveTo(-state.width * 0.08, baseY);
  context.bezierCurveTo(
    state.width * 0.24,
    baseY - amplitude,
    state.width * 0.58,
    baseY + amplitude,
    state.width * 1.08,
    baseY - amplitude * 0.22,
  );
  context.strokeStyle = color(stroke, alpha * state.energy * state.palette.lineStrength);
  context.lineWidth = width;
  context.stroke();
}

export function drawParticles(
  context: CanvasRenderingContext2D,
  state: AmbientState,
  particles: AmbientParticle[] = state.particles,
  alpha = 0.34,
  trails = true,
): void {
  for (const particle of particles) {
    const travel = state.reducedMotion ? 0 : (state.time * particle.speed * 0.00001) % 1.2;
    const x = ((particle.x + travel + Math.sin(state.time * 0.00018 + particle.phase) * 0.025) % 1.18) * state.width;
    const y = (particle.y + Math.cos(state.time * 0.00014 + particle.phase) * 0.018) * state.height;
    if (trails) {
      context.beginPath();
      context.moveTo(x - 16 * particle.speed, y + 8 * particle.speed);
      context.lineTo(x, y);
      context.strokeStyle = color(
        state.palette.line,
        alpha * 0.38 * state.energy * state.palette.lineStrength,
      );
      context.lineWidth = 0.7;
      context.stroke();
    }
    context.beginPath();
    context.arc(x, y, particle.size, 0, Math.PI * 2);
    context.fillStyle = color(particle.phase > 3 ? state.palette.secondary : state.palette.primary, alpha * state.energy);
    context.fill();
  }
}

export function drawComet(context: CanvasRenderingContext2D, state: AmbientState, offset = 0): void {
  const cycle = state.reducedMotion ? 0.56 : ((state.time * 0.000035 + offset) % 1.45) - 0.2;
  const x = cycle * state.width;
  const y = state.height * (0.18 + offset * 0.31) + cycle * state.height * 0.18;
  const gradient = context.createLinearGradient(x - 110, y - 42, x, y);
  gradient.addColorStop(0, color(state.palette.warm, 0));
  gradient.addColorStop(1, color(state.palette.warm, 0.38 * state.energy));
  context.beginPath();
  context.moveTo(x - 110, y - 42);
  context.lineTo(x, y);
  context.strokeStyle = gradient;
  context.lineWidth = 1.15;
  context.stroke();
}

export function drawCrosshair(context: CanvasRenderingContext2D, x: number, y: number, radius: number, stroke: string): void {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.moveTo(x - radius - 8, y);
  context.lineTo(x + radius + 8, y);
  context.moveTo(x, y - radius - 8);
  context.lineTo(x, y + radius + 8);
  context.strokeStyle = stroke;
  context.lineWidth = 0.7;
  context.stroke();
}
