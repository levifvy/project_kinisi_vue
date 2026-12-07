<template>
  <ion-button 
    @click="toggleTheme"
    fill="clear"
    class="theme-toggle"
    :aria-label="themeStore.isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
    :title="themeStore.isDark ? 'Tema claro' : 'Tema oscuro'"
  >
    <ion-icon 
      slot="icon-only"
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
/* Sin color propio: hereda el color de texto de la barra donde se coloca */
.theme-toggle {
  --padding-start: 8px;
  --padding-end: 8px;
  --border-radius: 50%;
  --color: inherit;
}

.theme-icon {
  font-size: 1.4rem;
  transition: transform 0.3s ease;
}

.theme-toggle:hover .theme-icon {
  transform: rotate(20deg);
}
</style>
