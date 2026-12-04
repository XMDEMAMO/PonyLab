import type { AmbientParticle, AmbientState } from './types';

export function color(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const expanded =
    value.length === 3
      ? value
          .split('')
          .map((character) => character + character)
          .join('')
      : value;
  const number = Number.parseInt(expanded, 16);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgb(${(number >> 16) & 255} ${(number >> 8) & 255} ${number & 255} / ${clamped})`;
}

export function getDampedParallax(state: AmbientState): { px: number; py: number } {
  if (state.reducedMotion) return { px: 0, py: 0 };
  const px = (state.smoothPointer.x / Math.max(1, state.width) - 0.5) * state.smoothPointer.active;
  const py = (state.smoothPointer.y / Math.max(1, state.height) - 0.5) * state.smoothPointer.active;
  return { px, py };
}

export function drawSoftRibbon(
  context: CanvasRenderingContext2D,
  state: AmbientState,
  offset: number,
  amplitude: number,
  speed: number,
  stroke: string,
  alpha: number,
  width = 1.1,
  layerIndex = 0,
): void {
  const { px, py } = getDampedParallax(state);
  const seconds = state.reducedMotion ? 2.4 : state.time * 0.001;
  const scrollShift = Math.sin(state.smoothScroll * 0.0016 + layerIndex * 0.9) * state.height * 0.028;
  const baseY = state.height * offset + py * (14 + layerIndex * 7) + scrollShift;
  const step = Math.max(28, Math.round(state.width / 36));

  context.beginPath();
  for (let x = -40; x <= state.width + 40; x += step) {
    const wave =
      Math.sin(x * 0.0021 + seconds * speed + layerIndex * 1.4) * amplitude +
      Math.cos(x * 0.0042 - seconds * speed * 0.7 + layerIndex) * (amplitude * 0.28);
    const drawX = x + px * (16 + layerIndex * 4);
    const drawY = baseY + wave;
    if (x === -40) context.moveTo(drawX, drawY);
    else context.lineTo(drawX, drawY);
  }
  context.strokeStyle = color(stroke, alpha * state.energy * state.palette.lineStrength);
  context.lineWidth = width;
  context.stroke();
}

export function drawBokehMotes(
  context: CanvasRenderingContext2D,
  state: AmbientState,
  particles: AmbientParticle[] = state.particles,
  alphaScale = 1,
): void {
  const { px, py } = getDampedParallax(state);
  const seconds = state.reducedMotion ? 2.6 : state.time * 0.001;
  const dt = state.reducedMotion ? 0 : Math.min(0.05, Math.max(0, state.delta / 1000));

  for (const mote of particles) {
    if (!state.reducedMotion && dt > 0) {
      mote.x += 0.0065 * mote.speed * dt;
      mote.y -= 0.0048 * mote.speed * dt;
      if (mote.x > 1.06) mote.x = -0.06;
      if (mote.y < -0.06) mote.y = 1.06;
    }

    const swayX = Math.sin(seconds * 0.55 + mote.phase) * 0.012;
    const parallaxFactor = (mote.depth + 1) * 18;
    const x = (mote.x + swayX) * state.width + px * parallaxFactor;
    const y = mote.y * state.height + py * parallaxFactor * 0.7;

    // Smooth 12% viewport-edge fade-in/out prevents any harsh wrapping pops.
    const marginX = Math.max(40, state.width * 0.12);
    const marginY = Math.max(40, state.height * 0.12);
    const edgeFade = Math.max(
      0,
      Math.min(x / marginX, (state.width - x) / marginX, y / marginY, (state.height - y) / marginY, 1),
    );
    if (edgeFade <= 0.01) continue;

    const breathe = state.reducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(seconds * 1.1 + mote.phase);
    const hex = state.palette[mote.tone];
    const strength = edgeFade * breathe * alphaScale * state.energy * state.palette.lineStrength;

    if (mote.depth === 2) {
      const glowRadius = mote.size * 3;
      const gradient = context.createRadialGradient(x, y, 0, x, y, glowRadius);
      gradient.addColorStop(0, color(hex, 0.38 * strength));
      gradient.addColorStop(1, color(hex, 0));
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(x, y, glowRadius, 0, Math.PI * 2);
      context.fill();
    } else {
      const baseAlpha = mote.depth === 1 ? 0.44 : 0.28;
      context.fillStyle = color(hex, baseAlpha * strength);
      context.beginPath();
      context.arc(x, y, mote.size, 0, Math.PI * 2);
      context.fill();
    }
  }
}

export function drawSoftHalo(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  hex: string,
  alpha: number,
): void {
  if (alpha <= 0.005 || radius <= 0) return;
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color(hex, alpha));
  gradient.addColorStop(1, color(hex, 0));
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}
