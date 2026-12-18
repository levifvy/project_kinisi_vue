// src/stores/theme.ts
import { defineStore } from 'pinia';

const STORAGE_KEY = 'themePreference';

export const useThemeStore = defineStore('theme', {
  state: () => ({
    isDark: false,
  }),
  actions: {
    /** Aplica la preferencia guardada o, si no hay, la del sistema. */
    init() {
      const saved = localStorage.getItem(STORAGE_KEY);
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
      this.applyTheme(saved ? saved === 'dark' : prefersDark, false);
    },
    toggleDarkMode(enable?: boolean) {
      this.applyTheme(enable ?? !this.isDark, true);
    },
    applyTheme(enable: boolean, persist: boolean) {
      this.isDark = enable;
      document.documentElement.classList.toggle('ion-palette-dark', enable);
      if (persist) {
        localStorage.setItem(STORAGE_KEY, enable ? 'dark' : 'light');
      }
    },
  },
});
