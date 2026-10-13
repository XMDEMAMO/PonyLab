import { access, readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const projectRoot = new URL('../../', import.meta.url);
const read = (pathname: string) => readFile(new URL(pathname, projectRoot), 'utf8');
const exists = async (pathname: string) => {
  try {
    await access(new URL(pathname, projectRoot));
    return true;
  } catch {
    return false;
  }
};

describe('P13 release contract', () => {
  it('adds sitemap, RSS, 404, and social metadata', async () => {
    const [config, layout] = await Promise.all([
      read('astro.config.mjs'),
      read('src/layouts/BaseLayout.astro'),
    ]);

    expect(config).toContain('@astrojs/sitemap');
    expect(config).toContain('sitemap()');
    expect(layout).toContain('property="og:title"');
    expect(layout).toContain('name="twitter:card"');
    await expect(
      Promise.all([exists('src/pages/rss.xml.ts'), exists('src/pages/404.astro')]),
    ).resolves.toEqual([true, true]);
    await expect(exists('public/robots.txt')).resolves.toBe(false);
  });

  it('uses one quality-gated hosting workflow and uploads only the static build', async () => {
    const deploy = await read('.github/workflows/deploy.yml');
    const workflow = parse(deploy);
    const steps = workflow.jobs['build-and-deploy'].steps as Array<{
      uses?: string;
      with?: Record<string, unknown>;
    }>;
    const upload = steps.find((step) =>
      step.uses?.startsWith('SamKirkland/FTP-Deploy-Action@'),
    );

    expect(deploy).toContain('branches: [main]');
    expect(deploy).toContain('contents: read');
    expect(deploy).toContain('npm run validate:content');
    expect(deploy).toContain('npm run check');
    expect(deploy).toContain('npm run test:unit');
    expect(deploy).toContain('npm run build');
    expect(deploy).toContain('npm run test:e2e');
    expect(upload).toBeDefined();
    expect(upload?.with).toMatchObject({
      server: '${{ secrets.FTP_SERVER }}',
      username: '${{ secrets.FTP_USERNAME }}',
      password: '${{ secrets.FTP_PASSWORD }}',
      'local-dir': 'dist/',
      'server-dir': '${{ secrets.FTP_SERVER_DIR }}',
      'dangerous-clean-slate': false,
    });
    expect(deploy).not.toContain('secrets.VPS_');
    expect(deploy).not.toContain('actions/upload-pages-artifact');
    expect(deploy).not.toContain('actions/deploy-pages');
  });

  it('runs the production E2E suite in Chromium and Firefox', async () => {
    const [playwright, ci] = await Promise.all([
      read('playwright.config.ts'),
      read('.github/workflows/ci.yml'),
    ]);

    expect(playwright).toContain("name: 'firefox'");
    expect(ci).toContain('chromium firefox');
  });
});
