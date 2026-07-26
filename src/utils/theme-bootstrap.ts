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
    const trigger = controller.querySelector('[data-theme-trigger]');
    if (trigger) {
      trigger.setAttribute('aria-label', '主题：' + label + '。打开主题菜单');
      trigger.title = '主题：' + label;
    }
    const labelElement = controller.querySelector('[data-theme-label]');
    if (labelElement) labelElement.textContent = label;
    controller.querySelectorAll('[data-theme-icon]').forEach((icon) => {
      icon.hidden = icon.dataset.themeIcon !== mode;
    });
    controller.querySelectorAll('[data-theme-option]').forEach((option) => {
      option.setAttribute('aria-checked', String(option.dataset.themeOption === mode));
    });
  };
  const setMenuOpen = (controller, open, focusSelected = false) => {
    const trigger = controller?.querySelector('[data-theme-trigger]');
    const menu = controller?.querySelector('[data-theme-menu]');
    if (!trigger || !menu) return;

    trigger.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (open) {
      menu.dataset.open = 'true';
      if (focusSelected) {
        const selected = menu.querySelector('[data-theme-option][aria-checked="true"]');
        (selected ?? menu.querySelector('[data-theme-option]'))?.focus();
      }
    } else {
      delete menu.dataset.open;
    }
  };
  const closeMenus = (except) => {
    document.querySelectorAll('[data-theme-controller]').forEach((controller) => {
      if (controller !== except) setMenuOpen(controller, false);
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
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest('[data-theme-trigger]');
    if (trigger) {
      const controller = trigger.closest('[data-theme-controller]');
      const open = trigger.getAttribute('aria-expanded') !== 'true';
      closeMenus(controller);
      setMenuOpen(controller, open);
      return;
    }

    const option = event.target.closest('[data-theme-option]');
    if (option) {
      const requestedMode = option.dataset.themeOption;
      const controller = option.closest('[data-theme-controller]');
      applyThemeMode(requestedMode, true);
      setMenuOpen(controller, false);
      controller?.querySelector('[data-theme-trigger]')?.focus();
      return;
    }

    closeMenus(null);
  });
  document.addEventListener('keydown', (event) => {
    if (!(event.target instanceof Element)) return;
    const controller = event.target.closest('[data-theme-controller]');
    if (!controller) return;

    if (event.key === 'Escape') {
      setMenuOpen(controller, false);
      controller.querySelector('[data-theme-trigger]')?.focus();
      return;
    }

    if (event.target.matches('[data-theme-trigger]') && event.key === 'ArrowDown') {
      event.preventDefault();
      closeMenus(controller);
      setMenuOpen(controller, true, true);
    }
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
