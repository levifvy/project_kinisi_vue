<template>
  <ion-header class="app-header">
    <!-- Una sola barra: logo, pestañas de navegación, tema y sesión -->
    <ion-toolbar color="primary" class="brand-toolbar">
      <div slot="start" class="logo-section" @click="goToPresentation">
        <logo-component class="logo-img" />
        <span class="logo-text">Κίνηση</span>
      </div>

      <NavBar />

      <ion-buttons slot="end" class="controls-section">
        <ThemeToggle />
        <CartButton />

        <!-- Se espera a que se restaure la sesión para no mostrar "Entrar" de más -->
        <template v-if="authStore.authReady">
          <UserMenu v-if="authStore.isAuthenticated" />
          <ion-button v-else class="session-button" aria-label="Iniciar sesión" @click="goToLogin">
            <ion-icon slot="start" :icon="logInOutline" />
            <span class="session-label">Entrar</span>
          </ion-button>
        </template>
      </ion-buttons>
    </ion-toolbar>

    <!-- Barras propias de cada página (título, botón atrás...) -->
    <slot />
  </ion-header>
</template>

<script setup lang="ts">
import { IonHeader, IonToolbar, IonButtons, IonButton, IonIcon } from '@ionic/vue';
import { logInOutline } from 'ionicons/icons';
import { useRoute, useRouter } from 'vue-router';
import ThemeToggle from '@/components/ThemeToggle.vue';
import NavBar from '@/components/NavBar.vue';
import LogoComponent from '@/components/LogoComponent.vue';
import CartButton from '@/components/CartButton.vue';
import UserMenu from '@/components/UserMenu.vue';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const goToPresentation = () => router.push('/presentation');
// Tras entrar, se vuelve a la página en la que se estaba
const goToLogin = () =>
  router.push({ path: '/login', query: route.path === '/home' ? {} : { redirect: route.fullPath } });
</script>

<style scoped>
.app-header {
  box-shadow: 0 2px 15px rgba(90, 36, 209, 0.15);
}

.brand-toolbar {
  --padding-start: 1rem;
  --padding-end: 0.5rem;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
}

.logo-text {
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  white-space: nowrap;
}

.controls-section {
  align-items: center;
  gap: 0.25rem;
}

.session-label {
  font-weight: 600;
  text-transform: none;
}

/* En pantallas medianas se ocultan los textos para dejar sitio a las pestañas */
@media (max-width: 760px) {
  .logo-text,
  .session-label {
    display: none;
  }
}

@media (max-width: 640px) {
  .brand-toolbar {
    --padding-start: 0.5rem;
    --padding-end: 0.25rem;
  }

  .controls-section {
    gap: 0;
  }
}
</style>
