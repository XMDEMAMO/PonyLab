import { access, readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

const projectRoot = new URL('../../', import.meta.url);
const readProjectFile = (pathname: string) => readFile(new URL(pathname, projectRoot), 'utf8');

describe('ambient backdrop contract', () => {
  it('keeps scene drawing separated behind one shared lifecycle engine', async () => {
    const sceneFiles = [
      'src/scripts/ambient/scene-home-stage-3.ts',
      'src/scripts/ambient/scene-blog.ts',
      'src/scripts/ambient/scene-projects.ts',
      'src/scripts/ambient/scene-about.ts',
    ];

    await expect(Promise.all(sceneFiles.map((pathname) => access(new URL(pathname, projectRoot))))).resolves.toEqual(
      sceneFiles.map(() => undefined),
    );

    const [component, engine] = await Promise.all([
      readProjectFile('src/components/ambient/AmbientBackdrop.astro'),
      readProjectFile('src/scripts/ambient/ambient-engine.ts'),
    ]);

    expect(component).toContain("registerClientLifecycle('ambient-backdrop'");
    expect(component).toContain('data-ambient-canvas');
    expect(engine).toContain("attributeFilter: ['data-theme', 'data-home-scroll-mode', 'data-home-motion-state']");
    expect(engine).toContain('Math.min(window.devicePixelRatio || 1, coarsePointer.matches ? 1.5 : 2)');
    expect(engine).toContain("document.addEventListener('visibilitychange'");
    expect(engine).toContain("window.matchMedia('(prefers-reduced-motion: reduce)')");
  });

  it('assigns an ambient scene only to the four requested index pages', async () => {
    const pages = await Promise.all([
      readProjectFile('src/pages/index.astro'),
      readProjectFile('src/pages/blog/index.astro'),
      readProjectFile('src/pages/projects.astro'),
      readProjectFile('src/pages/about.astro'),
    ]);

    expect(pages[0]).toContain('ambientMode="home-stage-3"');
    expect(pages[1]).toContain('ambientMode="blog"');
    expect(pages[2]).toContain('ambientMode="projects"');
    expect(pages[3]).toContain('ambientMode="about"');
  });

  it('uses dedicated light-theme line colors and does not paint duplicate blog years', async () => {
    const [engine, blogScene] = await Promise.all([
      readProjectFile('src/scripts/ambient/ambient-engine.ts'),
      readProjectFile('src/scripts/ambient/scene-blog.ts'),
    ]);

    expect(engine).toContain("line: '#4e798c'");
    expect(engine).toContain("lineSecondary: '#bc7696'");
    expect(engine).toContain('lineStrength: 1.08');
    expect(engine).toContain('smoothPointer');
    expect(blogScene).not.toContain('fillText');
    expect(blogScene).not.toContain('activeLabel');
  });
});
