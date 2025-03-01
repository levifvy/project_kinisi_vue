// src/stores/theme.ts
import { defineStore } from 'pinia';
import type { Product } from '@/types';

export const useThemeStore = defineStore('theme', {
  state: () => ({
    isDark: false // Estado añadido
  }),
  actions: {
    toggleDarkMode(enable: boolean) {
      this.isDark = enable; // Actualiza el estado
      if (enable) {
        document.body.classList.add('ion-palette-dark');
      } else {
        document.body.classList.remove('ion-palette-dark');
      }
    }
  }
});