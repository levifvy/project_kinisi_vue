<template>
  <ion-segment
    :value="activeSegment"
    class="nav-segment"
    :scrollable="true"
  >
    <ion-segment-button
      v-for="item in navItems"
      :key="item.value"
      :value="item.value"
      :title="item.label"
      @click="navigateTo(item.path)"
    >
      <ion-icon :icon="item.icon" />
      <ion-label class="nav-label">{{ item.label }}</ion-label>
    </ion-segment-button>
  </ion-segment>
</template>

<script setup lang="ts">
import { IonSegment, IonSegmentButton, IonIcon, IonLabel } from '@ionic/vue';
import {
  homeOutline,
  shirtOutline,
  heartOutline,
  sparklesOutline
} from 'ionicons/icons';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();

const navItems = [
  { value: 'home', path: '/home', icon: homeOutline, label: 'Inicio' },
  { value: 'catalog', path: '/catalog', icon: shirtOutline, label: 'Ropa' },
  { value: 'presentation', path: '/presentation', icon: sparklesOutline, label: 'Marca' },
  { value: 'wishlist', path: '/wishlist', icon: heartOutline, label: 'Deseos' }
];
// El carrito y la cuenta están a la derecha de la cabecera (icono y avatar)

// Si la página actual no está en la barra (p. ej. login), no se marca ninguna
const activeSegment = computed(() =>
  navItems.find(item => route.path.startsWith(item.path))?.value ?? ''
);

const navigateTo = (path: string) => {
  if (route.path !== path) router.push(path);
};
</script>

<style scoped>
/* Va dentro de la barra principal (AppHeader), sin barra propia */
.nav-segment {
  max-width: 460px;
  margin: 0 auto;
  --background: transparent;
}

ion-segment-button {
  --color: rgba(var(--ion-color-primary-contrast-rgb), 0.75);
  --color-checked: var(--ion-color-primary-contrast);
  --indicator-color: var(--ion-color-primary-contrast);
  --padding-top: 4px;
  --padding-bottom: 4px;
  --padding-start: 6px;
  --padding-end: 6px;
  min-width: 64px;
  min-height: 52px;
  text-transform: none;
}

ion-segment-button ion-icon {
  font-size: 1.2rem;
  margin: 0;
}

.nav-label {
  font-size: 0.7rem;
  margin: 2px 0 0;
}

/* En pantallas estrechas solo iconos, para que todo quepa en una línea */
@media (max-width: 640px) {
  ion-segment-button {
    min-width: 44px;
    --padding-start: 4px;
    --padding-end: 4px;
  }

  .nav-label {
    display: none;
  }
}
</style>
