import { readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

const projectRoot = new URL('../../', import.meta.url);

async function readProjectFile(pathname: string): Promise<string> {
  return readFile(new URL(pathname, projectRoot), 'utf8');
}

function readThemeBlock(tokens: string, selector: string): string {
  const start = tokens.indexOf(selector);
  const open = tokens.indexOf('{', start);
  const close = tokens.indexOf('}', open);

  return tokens.slice(open + 1, close);
}

describe('P1 design foundation', () => {
  it('exposes the approved semantic palette in both themes', async () => {
    const tokens = await readProjectFile('src/styles/tokens.css');
    const light = readThemeBlock(tokens, ':root,');
    const dark = readThemeBlock(tokens, "[data-theme='dark']");
    const palette = [
      '--color-paper',
      '--color-paper-secondary',
      '--color-ink',
      '--color-ink-secondary',
      '--color-muted',
      '--color-line',
      '--color-pink',
      '--color-blue',
      '--color-yellow',
      '--color-panel',
      '--color-panel-strong',
    ];

    for (const token of palette) {
      expect(light, `light theme ${token}`).toContain(`${token}:`);
      expect(dark, `dark theme ${token}`).toContain(`${token}:`);
    }
  });

  it('provides the approved container, radius, shadow, and motion aliases', async () => {
    const [tokens, global] = await Promise.all([
      readProjectFile('src/styles/tokens.css'),
      readProjectFile('src/styles/global.css'),
    ]);

    for (const token of [
      '--content-width',
      '--header-height',
      '--radius-small',
      '--radius-medium',
      '--radius-feature',
      '--shadow-floating',
      '--duration-fast',
      '--duration-normal',
      '--duration-page',
      '--ease-out',
    ]) {
      expect(tokens).toContain(`${token}:`);
    }

    expect(global).toMatch(/\.page-shell\s*{[^}]*var\(--content-width\)/s);
  });

  it.each([
    ['article', 'src/components/blog/PostCard.astro', '.post-card:hover'],
    ['project', 'src/components/projects/ProjectCard.astro', '.project-card:hover'],
    ['hobby', 'src/components/about/HobbyCard.astro', '.hobby-card:hover'],
  ])('keeps the %s card on its baseline during hover', async (_, pathname, selector) => {
    const source = await readProjectFile(pathname);
    const escapedSelector = selector.replaceAll('.', '\\.');
    const hoverBlock = source.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`))?.[1] ?? '';

    expect(hoverBlock).not.toMatch(/translateY\s*\(/);
    expect(hoverBlock).not.toContain('var(--shadow-floating)');
  });
});
