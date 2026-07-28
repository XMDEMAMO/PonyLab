import { aboutScene } from './scene-about';
import { blogScene } from './scene-blog';
import { homeStage3Scene } from './scene-home-stage-3';
import { projectsScene } from './scene-projects';
import type { AmbientMode, AmbientPalette, AmbientParticle, AmbientScene, AmbientState } from './types';

const scenes: Record<AmbientMode, AmbientScene> = {
  'home-stage-3': homeStage3Scene,
  blog: blogScene,
  projects: projectsScene,
  about: aboutScene,
};

const palettes: Record<'light' | 'dark', AmbientPalette> = {
  light: {
    primary: '#527f91',
    secondary: '#ad6e83',
    warm: '#b98e31',
    ink: '#17313b',
    line: '#a36f00',
    lineSecondary: '#c18a17',
    lineStrength: 2.25,
    gridStrength: 1.75,
  },
  dark: {
    primary: '#8ab8c5',
    secondary: '#d59aab',
    warm: '#dec45e',
    ink: '#d8e6e9',
    line: '#8ab8c5',
    lineSecondary: '#d59aab',
    lineStrength: 1,
    gridStrength: 1,
  },
};

function createRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function createParticles(count: number, seed: number): AmbientParticle[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    size: 0.55 + random() * 1.45,
    speed: 0.38 + random() * 0.9,
    phase: random() * Math.PI * 2,
  }));
}

function getPalette(): AmbientPalette {
  return document.documentElement.dataset.theme === 'dark' ? palettes.dark : palettes.light;
}

export function initializeAmbientBackdrop(root: HTMLElement): () => void {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-ambient-canvas]');
  const context = canvas?.getContext('2d');
  const mode = root.dataset.ambientMode as AmbientMode | undefined;

  if (!canvas || !context || !mode || !(mode in scenes)) return () => undefined;

  const scene = scenes[mode];
  const controller = new AbortController();
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = coarsePointer.matches || window.innerWidth < 768;
  const density = mobile ? 0.52 : 1;
  const state: AmbientState = {
    width: window.innerWidth,
    height: window.innerHeight,
    time: 0,
    delta: 0,
    energy: 1,
    scroll: window.scrollY,
    pointer: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, active: false },
    focus: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, active: false },
    particles: createParticles(Math.max(10, Math.round(scene.particles * density)), 1729 + scene.particles),
    nodes: createParticles(Math.max(0, Math.round(scene.nodes * density)), 617 + scene.nodes),
    palette: getPalette(),
    reducedMotion: reducedMotion.matches,
  };
  let frameId = 0;
  let lastFrame = 0;
  let focusElement: HTMLElement | null = null;

  const isHomeActive = () => mode !== 'home-stage-3'
    || document.documentElement.dataset.homeScrollMode === 'natural'
    || document.documentElement.dataset.homeMotionState === 'content';

  const resize = () => {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, coarsePointer.matches ? 1 : 1.25);
    canvas.width = Math.max(1, Math.round(state.width * dpr));
    canvas.height = Math.max(1, Math.round(state.height * dpr));
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (time: number, delta = 0) => {
    state.time = time;
    state.delta = delta;
    state.scroll = window.scrollY;
    state.palette = getPalette();
    const profileExit = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--home-profile-exit'));
    state.energy = mode === 'home-stage-3' && Number.isFinite(profileExit)
      ? Math.max(0.08, profileExit)
      : 1;

    if (focusElement?.isConnected) {
      const box = focusElement.getBoundingClientRect();
      state.focus.x = box.left + box.width * 0.5;
      state.focus.y = box.top + box.height * 0.5;
    }

    context.clearRect(0, 0, state.width, state.height);
    scene.draw(context, state);
  };

  const schedule = () => {
    if (frameId || document.hidden || state.reducedMotion || !isHomeActive()) return;
    frameId = window.requestAnimationFrame(frame);
    root.dataset.ambientRenderState = 'running';
  };

  const frame = (time: number) => {
    frameId = 0;
    if (document.hidden || !isHomeActive()) {
      root.dataset.ambientRenderState = 'paused';
      return;
    }
    const fps = mobile ? scene.mobileFps : scene.fps;
    const interval = 1000 / fps;
    if (time - lastFrame >= interval) {
      draw(time, time - lastFrame);
      lastFrame = time;
    }
    schedule();
  };

  const renderStaticOrStart = () => {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    state.reducedMotion = reducedMotion.matches;
    if (state.reducedMotion) {
      root.dataset.ambientRenderState = 'static';
      draw(2600);
      return;
    }
    if (!isHomeActive()) {
      root.dataset.ambientRenderState = 'paused';
      draw(1800);
      return;
    }
    schedule();
  };

  const onPointerMove = (event: PointerEvent) => {
    state.pointer.x = event.clientX;
    state.pointer.y = event.clientY;
    state.pointer.active = true;
  };

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (state.reducedMotion) draw(2600);
  }, { passive: true, signal: controller.signal });
  window.addEventListener('pointermove', onPointerMove, { passive: true, signal: controller.signal });
  window.addEventListener('pointerleave', () => {
    state.pointer.active = false;
  }, { signal: controller.signal });
  document.addEventListener('visibilitychange', renderStaticOrStart, { signal: controller.signal });
  reducedMotion.addEventListener('change', renderStaticOrStart, { signal: controller.signal });

  const documentObserver = new MutationObserver(() => {
    if (state.reducedMotion) draw(2600);
    renderStaticOrStart();
  });
  documentObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-home-scroll-mode', 'data-home-motion-state'],
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
    if (!visible) return;
    const element = visible.target as HTMLElement;
    const box = element.getBoundingClientRect();
    state.focus = { x: box.left + box.width * 0.5, y: box.top + box.height * 0.5, active: true };
  }, { threshold: [0.12, 0.35, 0.62] });

  if (mode === 'about') {
    root.dataset.ambientInteraction = 'about-sections';
    document.querySelectorAll<HTMLElement>('[data-about-profile], [data-hobby-showcase]').forEach((element) => sectionObserver.observe(element));
  }
  if (mode === 'projects') {
    root.dataset.ambientInteraction = 'project-cards';
    document.querySelectorAll<HTMLElement>('[data-project-card]').forEach((card) => {
      card.addEventListener('pointerenter', () => {
        focusElement = card;
        state.focus.active = true;
      }, { signal: controller.signal });
      card.addEventListener('pointerleave', () => {
        focusElement = null;
        state.focus.active = false;
      }, { signal: controller.signal });
      card.addEventListener('focusin', () => {
        focusElement = card;
        state.focus.active = true;
      }, { signal: controller.signal });
      card.addEventListener('focusout', () => {
        focusElement = null;
        state.focus.active = false;
      }, { signal: controller.signal });
    });
  }

  renderStaticOrStart();

  return () => {
    controller.abort();
    documentObserver.disconnect();
    sectionObserver.disconnect();
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  };
}
