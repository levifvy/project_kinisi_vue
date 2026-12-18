<template>
  <ion-header class="app-header">
    <!-- Una sola barra: logo, pestañas de navegación, tema y sesión -->
    <ion-toolbar color="primary" class="brand-toolbar">
      <router-link
        slot="start"
        to="/presentation"
        class="logo-section"
        title="Conoce la marca"
        aria-label="Κίνηση, conoce la marca"
      >
        <logo-component class="logo-img" />
        <span class="logo-text">Κίνηση</span>
      </router-link>

      <NavBar />

      <ion-buttons slot="end" class="controls-section">
        <ThemeToggle />
        <HeaderIconLink
          to="/wishlist"
          :icon="heartOutline"
          :active-icon="heart"
          label="Lista de deseos"
          :count="wishlist.count"
          :unit="['prenda guardada', 'prendas guardadas']"
        />
        <HeaderIconLink
          to="/cart"
          :icon="bagHandleOutline"
          :active-icon="bagHandle"
          label="Carrito"
          :count="cart.totalItems"
        />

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
import { bagHandle, bagHandleOutline, heart, heartOutline, logInOutline } from 'ionicons/icons';
import { useRoute, useRouter } from 'vue-router';
import ThemeToggle from '@/components/ThemeToggle.vue';
import NavBar from '@/components/NavBar.vue';
import LogoComponent from '@/components/LogoComponent.vue';
import HeaderIconLink from '@/components/HeaderIconLink.vue';
import UserMenu from '@/components/UserMenu.vue';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { useWishlistStore } from '@/stores/wishlist';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const cart = useCartStore();
const wishlist = useWishlistStore();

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
  border-radius: 999px;
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}

.logo-section:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 4px;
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
