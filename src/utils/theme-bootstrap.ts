import type { ThemeConfig } from '../config/theme';

export function createThemeBootstrapScript(config: ThemeConfig): string {
  const serializedConfig = JSON.stringify(config).replaceAll('<', '\\u003c');

  return `(() => {
  const config = ${serializedConfig};
  const globalKey = '__ponylabTheme';
  const existing = window[globalKey];

  if (existing) {
    existing.applyStoredTheme();
    return;
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const isThemeMode = (value) => config.modes.includes(value);
  const resolveTheme = (mode) => mode === 'system'
    ? (mediaQuery.matches ? 'dark' : 'light')
    : mode;
  const getStoredMode = () => {
    try {
      const storedMode = window.localStorage.getItem(config.storageKey);
      return isThemeMode(storedMode) ? storedMode : config.defaultMode;
    } catch {
      return config.defaultMode;
    }
  };
  const updateController = (controller, mode) => {
    const labelKey = mode[0].toUpperCase() + mode.slice(1);
    const label = controller.dataset['label' + labelKey] ?? mode;
    controller.dataset.currentMode = mode;
    controller.setAttribute('aria-label', '主题：' + label + '。点击切换');
    controller.title = '主题：' + label;
    const labelElement = controller.querySelector('[data-theme-label]');
    if (labelElement) labelElement.textContent = label;
    controller.querySelectorAll('[data-theme-icon]').forEach((icon) => {
      icon.hidden = icon.dataset.themeIcon !== mode;
    });
  };
  const applyThemeMode = (requestedMode, persist = false) => {
    const mode = isThemeMode(requestedMode) ? requestedMode : config.defaultMode;
    const resolvedTheme = resolveTheme(mode);
    const root = document.documentElement;
    root.dataset.js = 'true';
    root.dataset.themeMode = mode;
    root.dataset.theme = resolvedTheme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', config.themeColor[resolvedTheme]);
    document.querySelectorAll('[data-theme-controller]')
      .forEach((controller) => updateController(controller, mode));

    if (persist) {
      try {
        window.localStorage.setItem(config.storageKey, mode);
      } catch {
        // The selected theme still applies when storage is unavailable.
      }
    }
  };
  const applyStoredTheme = () => applyThemeMode(getStoredMode(), false);
  const api = { applyStoredTheme, applyThemeMode };
  window[globalKey] = api;

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element
      ? event.target.closest('[data-theme-controller]')
      : null;
    if (!(target instanceof HTMLButtonElement)) return;

    const currentMode = isThemeMode(document.documentElement.dataset.themeMode)
      ? document.documentElement.dataset.themeMode
      : config.defaultMode;
    const currentIndex = Math.max(0, config.modes.indexOf(currentMode));
    const nextMode = config.modes[(currentIndex + 1) % config.modes.length]
      ?? config.defaultMode;
    applyThemeMode(nextMode, true);
  });
  document.addEventListener('astro:after-swap', applyStoredTheme);
  document.addEventListener('astro:page-load', applyStoredTheme);
  mediaQuery.addEventListener('change', () => {
    if (document.documentElement.dataset.themeMode === 'system') {
      applyThemeMode('system', false);
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === config.storageKey) applyStoredTheme();
  });

  applyStoredTheme();
})();`;
}
