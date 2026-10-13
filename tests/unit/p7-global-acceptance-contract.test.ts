import { readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const projectRoot = new URL('../../', import.meta.url);
const read = (pathname: string) => readFile(new URL(pathname, projectRoot), 'utf8');

describe('P7 global acceptance contract', () => {
  it('keeps hosting deployment gated on validation, the complete build, and E2E', async () => {
    const [deploy, ci, packageJsonSource] = await Promise.all([
      read('.github/workflows/deploy.yml'),
      read('.github/workflows/ci.yml'),
      read('package.json'),
    ]);
    const packageJson = JSON.parse(packageJsonSource) as { scripts: Record<string, string> };
    const workflow = parse(deploy);
    const steps = workflow.jobs['build-and-deploy'].steps as Array<{
      run?: string;
      uses?: string;
    }>;
    const uploadIndex = steps.findIndex((step) =>
      step.uses?.startsWith('SamKirkland/FTP-Deploy-Action@'),
    );

    expect(packageJson.scripts.build).toContain('build:astro');
    expect(packageJson.scripts.build).toContain('build:search');
    expect(deploy).toContain('npm run check');
    expect(deploy).toContain('npm run test:unit');
    expect(deploy).toContain('npm run build');
    expect(deploy).toContain('npm run test:e2e');
    expect(uploadIndex).toBeGreaterThanOrEqual(0);
    for (const command of [
      'npm run validate:content',
      'npm run check',
      'npm run test:unit',
      'npm run build',
      'npm run test:e2e',
    ]) {
      const gateIndex = steps.findIndex((step) => step.run?.trim() === command);
      expect(gateIndex, command).toBeGreaterThanOrEqual(0);
      expect(gateIndex, command).toBeLessThan(uploadIndex);
    }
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
