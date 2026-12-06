<template>
  <ion-toolbar class="nav-toolbar">
    <ion-buttons slot="start">
      <ion-menu-button color="light" />
    </ion-buttons>

    <ion-segment 
      :value="activeSegment"
      class="nav-segment"
      :scrollable="true"
    >
      <ion-segment-button 
        v-for="(item, index) in navItems" 
        :key="index"
        :value="item.value"
        @click="navigateTo(item.path)"
      >
        <ion-icon :icon="item.icon" size="small" />
        <span class="nav-label">{{ item.label }}</span>
      </ion-segment-button>
    </ion-segment>

    <ion-buttons slot="end">
      <ion-button @click="logout">
        <ion-icon :icon="logOutOutline" color="light" />
      </ion-button>
    </ion-buttons>
  </ion-toolbar>
</template>

<script setup lang="ts">
import { 
  IonToolbar, 
  IonButtons, 
  IonMenuButton, 
  IonSegment, 
  IonSegmentButton, 
  IonIcon, 
  IonButton 
} from '@ionic/vue';
import { 
  homeOutline, 
  shirtOutline, 
  cartOutline, 
  personOutline, 
  logOutOutline 
} from 'ionicons/icons';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const navItems = [
  { value: 'home', path: '/home', icon: homeOutline, label: 'Inicio' },
  { value: 'catalog', path: '/catalog', icon: shirtOutline, label: 'Ropa' },
  { value: 'cart', path: '/cart', icon: cartOutline, label: 'Tienda' },
  { value: 'profile', path: '/profile', icon: personOutline, label: 'Perfil' }
];

const activeSegment = computed(() =>
  navItems.find(item => route.path.startsWith(item.path))?.value ?? 'home'
);

const navigateTo = (path: string) => {
  router.push(path);
};

const logout = async () => {
  try {
    await authStore.logout();
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
  router.push('/login');
};
</script>

<style scoped>
.nav-toolbar {
  --background: var(--ion-color-secondary);
  position: fixed;
  top: 56px;
  width: 100%;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(90, 36, 209, 0.2);
}

.nav-segment {
  max-width: 800px;
  margin: 0 auto;
  --background: transparent;
}

ion-segment-button {
  --color: var(--ion-color-light);
  --color-checked: #ffffff;
  --indicator-color: #C75AEF;
  --padding-top: 8px;
  --padding-bottom: 8px;
}

.nav-label {
  font-size: 0.75rem;
  margin-top: 4px;
  display: block;
}

@media (max-width: 768px) {
  .nav-segment {
    overflow-x: auto;
    justify-content: flex-start;
  }
  
  ion-segment-button {
    min-width: 80px;
  }
}
</style>