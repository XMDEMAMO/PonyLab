import { describe, expect, it } from 'vitest';

import astroConfig from '../../astro.config.mjs';

describe('Astro deployment configuration', () => {
  it('uses the custom-domain root deployment values', () => {
    expect(astroConfig).toMatchObject({
      site: 'https://pony-lab.com',
      trailingSlash: 'always',
    });
    expect(astroConfig.base).toBeUndefined();
  });

  it('keeps the site statically generated without an adapter', () => {
    expect(astroConfig.output ?? 'static').toBe('static');
    expect(astroConfig.adapter).toBeUndefined();
  });
});
