<template>
  <ion-header class="app-header">
    <!-- Barra de marca: logo, tema y sesión -->
    <ion-toolbar color="primary" class="brand-toolbar">
      <div slot="start" class="logo-section" @click="goToPresentation">
        <logo-component class="logo-img" />
        <span class="logo-text">Κίνηση</span>
      </div>

      <ion-buttons slot="end" class="controls-section">
        <ThemeToggle />

        <ion-button
          v-if="authStore.isAuthenticated"
          class="session-button"
          aria-label="Cerrar sesión"
          @click="logout"
        >
          <ion-icon slot="start" :icon="logOutOutline" />
          <span class="session-label">Salir</span>
        </ion-button>
        <ion-button
          v-else
          class="session-button"
          aria-label="Iniciar sesión"
          @click="goToLogin"
        >
          <ion-icon slot="start" :icon="logInOutline" />
          <span class="session-label">Entrar</span>
        </ion-button>
      </ion-buttons>
    </ion-toolbar>

    <!-- Barra de navegación entre páginas -->
    <NavBar />

    <!-- Barras propias de cada página (título, botón atrás...) -->
    <slot />
  </ion-header>
</template>

<script setup lang="ts">
import { IonHeader, IonToolbar, IonButtons, IonButton, IonIcon } from '@ionic/vue';
import { logInOutline, logOutOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';
import ThemeToggle from '@/components/ThemeToggle.vue';
import NavBar from '@/components/NavBar.vue';
import LogoComponent from '@/components/LogoComponent.vue';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const goToPresentation = () => router.push('/presentation');
const goToLogin = () => router.push('/login');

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
  gap: 0.25rem;
}

.session-label {
  font-weight: 600;
  text-transform: none;
}

@media (max-width: 480px) {
  .logo-text {
    font-size: 1.2rem;
  }

  /* En móvil solo se muestra el icono */
  .session-label {
    display: none;
  }
}
</style>
