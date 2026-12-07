<template>
  <ion-toolbar color="secondary" class="nav-toolbar">
    <ion-segment
      :value="activeSegment"
      class="nav-segment"
      :scrollable="true"
    >
      <ion-segment-button
        v-for="item in navItems"
        :key="item.value"
        :value="item.value"
        @click="navigateTo(item.path)"
      >
        <ion-icon :icon="item.icon" />
        <ion-label class="nav-label">{{ item.label }}</ion-label>
      </ion-segment-button>
    </ion-segment>
  </ion-toolbar>
</template>

<script setup lang="ts">
import { IonToolbar, IonSegment, IonSegmentButton, IonIcon, IonLabel } from '@ionic/vue';
import {
  homeOutline,
  shirtOutline,
  heartOutline,
  cartOutline,
  personOutline
} from 'ionicons/icons';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();

const navItems = [
  { value: 'home', path: '/home', icon: homeOutline, label: 'Inicio' },
  { value: 'catalog', path: '/catalog', icon: shirtOutline, label: 'Ropa' },
  { value: 'wishlist', path: '/wishlist', icon: heartOutline, label: 'Deseos' },
  { value: 'cart', path: '/cart', icon: cartOutline, label: 'Carrito' },
  { value: 'profile', path: '/profile', icon: personOutline, label: 'Perfil' }
];

// Si la página actual no está en la barra (p. ej. login), no se marca ninguna
const activeSegment = computed(() =>
  navItems.find(item => route.path.startsWith(item.path))?.value ?? ''
);

const navigateTo = (path: string) => {
  if (route.path !== path) router.push(path);
};
</script>

<style scoped>
.nav-segment {
  max-width: 800px;
  margin: 0 auto;
  --background: transparent;
}

ion-segment-button {
  --color: rgba(var(--ion-color-secondary-contrast-rgb), 0.75);
  --color-checked: var(--ion-color-secondary-contrast);
  --indicator-color: var(--ion-color-secondary-contrast);
  --padding-top: 6px;
  --padding-bottom: 6px;
  min-width: 72px;
  text-transform: none;
}

.nav-label {
  font-size: 0.75rem;
  margin-top: 2px;
}
</style>
