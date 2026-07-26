import { access, readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

const projectRoot = new URL('../../', import.meta.url);
const read = (pathname: string) => readFile(new URL(pathname, projectRoot), 'utf8');

describe('P6 page transition contract', () => {
  it('installs a persistent Astro transition shell in the shared layout', async () => {
    await expect(access(new URL('src/components/global/PageTransition.astro', projectRoot))).resolves.toBeUndefined();

    const [layout, transition] = await Promise.all([
      read('src/layouts/BaseLayout.astro'),
      read('src/components/global/PageTransition.astro'),
    ]);

    expect(layout).toContain('<ClientRouter />');
    expect(layout).toContain('<PageTransition />');
    expect(transition).toContain('transition:persist="page-transition"');
    expect(transition).toContain('data-page-transition');
    expect(transition).toContain('data-transition-curtain="top"');
    expect(transition).toContain('data-transition-curtain="bottom"');
    expect(transition).toContain('page-transition__curtain--top');
    expect(transition).toContain('page-transition__curtain--bottom');
    expect(transition).toContain('linear-gradient(130deg, #273149, #3a4258)');
    expect(transition).toContain('<b>PonyLab</b>');
    expect(transition).toContain('@keyframes transition-line');
    expect(transition).toContain('pointer-events: auto');
  });

  it('coordinates exit, swap, and entry through Astro lifecycle events', async () => {
    const transition = await read('src/components/global/PageTransition.astro');

    for (const event of [
      'astro:before-preparation',
      'astro:before-swap',
      'astro:after-swap',
      'astro:page-load',
    ]) {
      expect(transition).toContain(event);
    }
    expect(transition).toContain('event.loader');
    expect(transition).toContain("setShellState('leaving')");
    expect(transition).toContain("setShellState('covered')");
    expect(transition).toContain("setShellState('entering')");
  });

  it('removes timing and transforms when reduced motion is requested', async () => {
    const transition = await read('src/components/global/PageTransition.astro');

    expect(transition).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
    expect(transition).toContain('@media (prefers-reduced-motion: reduce)');
    expect(transition).toContain('transition: none !important');
  });
});
