import { access, readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

const projectRoot = new URL('../../', import.meta.url);

async function readProjectFile(pathname: string): Promise<string> {
  return readFile(new URL(pathname, projectRoot), 'utf8');
}

async function projectFileExists(pathname: string): Promise<boolean> {
  try {
    await access(new URL(pathname, projectRoot));
    return true;
  } catch {
    return false;
  }
}

describe('P8 projects and about boundary', () => {
  it('creates only the approved P8 data, components, routes, utility, and report', async () => {
    const files = [
      'src/types/showcase.ts',
      'src/utils/projects.ts',
      'src/data/projects.ts',
      'src/data/hobbies.ts',
      'src/config/about.ts',
      'src/components/projects/ProjectFilter.astro',
      'src/components/projects/ProjectGrid.astro',
      'src/components/projects/ProjectCard.astro',
      'src/components/about/AboutProfile.astro',
      'src/components/about/Timeline.astro',
      'src/components/about/HobbyShowcase.astro',
      'src/components/about/HobbyCard.astro',
      'src/pages/projects.astro',
      'src/pages/about.astro',
      'docs/stage-reports/p8-projects-about-report.md',
    ];

    await expect(Promise.all(files.map(projectFileExists))).resolves.toEqual(
      files.map(() => true),
    );
  });

  it('keeps the two real project records and three complete hobby groups in typed data', async () => {
    const [projects, hobbies] = await Promise.all([
      readProjectFile('src/data/projects.ts'),
      readProjectFile('src/data/hobbies.ts'),
    ]);

    expect(projects).toContain('satisfies readonly ProjectRecord[]');
    expect(projects.match(/slug:/gu)).toHaveLength(2);
    expect(hobbies).toContain('satisfies readonly HobbyRecord[]');
    expect(hobbies.match(/slug:/gu)).toHaveLength(12);
  });

  it('keeps projects discoverable from the refreshed home page without a stats component', async () => {
    const [homePage, homePageLinks] = await Promise.all([
      readProjectFile('src/pages/index.astro'),
      readProjectFile('src/components/home/HomePageLinks.astro'),
    ]);

    expect(homePage).toContain('HomePageLinks links={pageLinks}');
    expect(homePage).not.toContain("from '../data/projects'");
    expect(homePageLinks).toContain('data-home-page-links');
    expect(await projectFileExists('src/components/home/SiteStats.astro')).toBe(false);
    expect(await projectFileExists('src/components/home/ProjectStats.astro')).toBe(false);
  });

  it('advances the project handoff and links the P8 report', async () => {
    const readme = await readProjectFile('README.md');

    expect(readme).toContain('P0–P13 已实施');
    expect(readme).toContain('/projects/');
    expect(readme).toContain('/about/');
  });

  it('keeps an empty project collection understandable without JavaScript', async () => {
    const projectGrid = await readProjectFile('src/components/projects/ProjectGrid.astro');

    expect(projectGrid).toContain('groups.length === 0');
    expect(projectGrid).toContain('data-project-empty');
  });

  it('keeps profile facts separate from the single social link rail', async () => {
    const [aboutConfig, aboutProfile] = await Promise.all([
      readProjectFile('src/config/about.ts'),
      readProjectFile('src/components/about/AboutProfile.astro'),
    ]);

    expect(aboutConfig).not.toContain("label: 'Link'");
    expect(aboutProfile).toContain('aria-label="社交链接"');
    expect(aboutProfile).not.toContain('about-dossier__socials-label');
    expect(aboutProfile).toContain('last-child:nth-child(odd)');
  });

  it('contains the later Pagefind, music, and scroll phases after P8 completion', async () => {
    const packageJson = JSON.parse(await readProjectFile('package.json')) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };

    expect(packageJson.scripts).toHaveProperty('build:search');
    expect(packageJson.devDependencies).toHaveProperty('pagefind');
    expect(await projectFileExists('src/components/global/GlobalMusicPlayer.astro')).toBe(true);
    expect(await projectFileExists('src/components/global/ScrollProgressControl.astro')).toBe(true);
  });
});
