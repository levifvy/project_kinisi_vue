<template>
  <ion-button 
    @click="toggleTheme"
    color="primary"
    class="theme-toggle"
    aria-label="Alternar tema"
  >
    <ion-icon 
      :icon="currentThemeIcon" 
      class="theme-icon"
    />
  </ion-button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonButton, IonIcon } from '@ionic/vue';
import { moonOutline, sunnyOutline } from 'ionicons/icons';
import { useThemeStore } from '@/stores/theme';

const themeStore = useThemeStore();

const currentThemeIcon = computed(() =>
  themeStore.isDark ? sunnyOutline : moonOutline
);

const toggleTheme = () => themeStore.toggleDarkMode();
</script>

<style scoped>
/* Tus estilos se mantienen igual */
.theme-toggle {
  --padding-start: 8px;
  --padding-end: 8px;
  --border-radius: 50%;
  width: 48px;
  height: 48px;
}

.theme-icon {
  font-size: 1.5rem;
  transition: transform 0.3s ease;
}

.theme-toggle:hover .theme-icon {
  transform: rotate(20deg);
}

body.ion-palette-dark .theme-icon {
  color: var(--ion-color-secondary);
}
</style>