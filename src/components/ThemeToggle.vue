<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="themeStore.isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
    :title="themeStore.isDark ? 'Tema claro' : 'Tema oscuro'"
    @click="toggleTheme"
  >
    <ion-icon :icon="currentThemeIcon" class="theme-icon" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonIcon } from '@ionic/vue';
import { moonOutline, sunnyOutline } from 'ionicons/icons';
import { useThemeStore } from '@/stores/theme';

const themeStore = useThemeStore();

const currentThemeIcon = computed(() => (themeStore.isDark ? sunnyOutline : moonOutline));

const toggleTheme = () => themeStore.toggleDarkMode();
</script>

<style scoped>
/* Sin color propio: hereda el color de texto de la barra donde se coloca */
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background 0.15s ease;
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.14);
}

.theme-toggle:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.theme-icon {
  font-size: 1.4rem;
  transition: transform 0.3s ease;
}

.theme-toggle:hover .theme-icon {
  transform: rotate(20deg);
}
</style>
