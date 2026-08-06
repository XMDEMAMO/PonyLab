import { readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

const projectRoot = new URL('../../', import.meta.url);
const read = (pathname: string) => readFile(new URL(pathname, projectRoot), 'utf8');

describe('P7 global acceptance contract', () => {
  it('keeps VPS deployment gated on the complete production build', async () => {
    const [deploy, ci, packageJsonSource] = await Promise.all([
      read('.github/workflows/deploy.yml'),
      read('.github/workflows/ci.yml'),
      read('package.json'),
    ]);
    const packageJson = JSON.parse(packageJsonSource) as { scripts: Record<string, string> };

    expect(packageJson.scripts.build).toContain('build:astro');
    expect(packageJson.scripts.build).toContain('build:search');
    expect(deploy).toContain('npm run check');
    expect(deploy).toContain('npm run test:unit');
    expect(deploy).toContain('npm run build');
    expect(deploy).toContain('npm run test:e2e');
    expect(deploy).toContain('rsync -az --delete');
    expect(deploy).toContain('/var/www/ponylab/');
    expect(ci).toContain('playwright install --with-deps chromium firefox');
  });

  it('documents this batch without claiming an automatic merge or deployment', async () => {
    const report = await read('docs/stage-reports/p7-global-interaction-acceptance-report.md');

    expect(report).toContain('P5–P7');
    expect(report).toContain('不自动播放');
    expect(report).toContain('GitHub Pages');
    expect(report).toContain('未合并到 `main`');
  });
});
