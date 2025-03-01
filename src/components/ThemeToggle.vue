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
// Importaciones corregidas
import { ref, computed, onMounted } from 'vue';
import { IonButton, IonIcon } from '@ionic/vue';
import { moonOutline, sunnyOutline } from 'ionicons/icons';

// Estado reactivo con tipado explícito
const isDarkMode = ref(false);

// Detectar tema inicial
onMounted(() => {
  isDarkMode.value = document.body.classList.contains('ion-palette-dark');
});

// Computed con tipo correcto para iconos
const currentThemeIcon = computed(() => {
  return isDarkMode.value ? sunnyOutline : moonOutline;
});

// Función para alternar tema
const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value;
  document.body.classList.toggle('ion-palette-dark', isDarkMode.value);
  localStorage.setItem('themePreference', isDarkMode.value ? 'dark' : 'light');
};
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