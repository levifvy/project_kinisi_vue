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

        <!-- Se espera a que Firebase restaure la sesión para no mostrar "Entrar" de más -->
        <template v-if="authStore.authReady">
          <!-- En Perfil ya hay un botón de cerrar sesión en su propia barra -->
          <ion-button
            v-if="authStore.isAuthenticated && !isProfilePage"
            class="session-button"
            aria-label="Cerrar sesión"
            @click="logout"
          >
            <ion-icon slot="start" :icon="logOutOutline" />
            <span class="session-label">Salir</span>
          </ion-button>
          <ion-button
            v-else-if="!authStore.isAuthenticated"
            class="session-button"
            aria-label="Iniciar sesión"
            @click="goToLogin"
          >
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
import { logInOutline, logOutOutline } from 'ionicons/icons';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ThemeToggle from '@/components/ThemeToggle.vue';
import NavBar from '@/components/NavBar.vue';
import LogoComponent from '@/components/LogoComponent.vue';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const isProfilePage = computed(() => route.path.startsWith('/profile'));

const goToPresentation = () => router.push('/presentation');
const goToLogin = () => router.push('/login');

const logout = async () => {
  try {
    await authStore.logout();
    router.push('/login');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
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
