<template>
  <AuthLayout>
    <ion-card class="auth-card">
      <ion-card-header>
        <ion-card-title class="text-primary">Bienvenido a Κίνηση</ion-card-title>
        <ion-card-subtitle>Inicia sesión para continuar</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <DemoModeNotice />

        <form class="auth-form" novalidate @submit.prevent="handleLogin">
          <ion-item>
            <ion-input
              v-model="email"
              label="Correo electrónico"
              label-placement="stacked"
              type="email"
              autocomplete="email"
              inputmode="email"
              placeholder="tucorreo@ejemplo.com"
              data-testid="login-email"
              required
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="password"
              label="Contraseña"
              label-placement="stacked"
              type="password"
              autocomplete="current-password"
              placeholder="••••••••"
              data-testid="login-password"
              required
            >
              <ion-input-password-toggle slot="end" />
            </ion-input>
          </ion-item>

          <ion-text v-if="errorMessage" color="danger">
            <p class="auth-message" role="alert">{{ errorMessage }}</p>
          </ion-text>

          <ion-button class="auth-submit" type="submit" expand="block" :disabled="loading" data-testid="login-submit">
            <ion-spinner v-if="loading" name="crescent" />
            <span v-else>Ingresar</span>
          </ion-button>
        </form>

        <template v-if="!authStore.isDemoMode">
          <div class="auth-divider">o continúa con</div>
          <div class="social-auth">
            <ion-button
              fill="clear"
              aria-label="Entrar con Google"
              :disabled="loading"
              @click="signInWithSocial('google')"
            >
              <ion-icon slot="icon-only" :icon="logoGoogle" />
            </ion-button>
            <ion-button
              fill="clear"
              aria-label="Entrar con Facebook"
              :disabled="loading"
              @click="signInWithSocial('facebook')"
            >
              <ion-icon slot="icon-only" :icon="logoFacebook" />
            </ion-button>
          </div>
        </template>

        <div class="auth-links">
          <router-link :to="{ path: '/register', query: route.query }">Crear cuenta</router-link>
          <router-link :to="{ path: '/forgot-password', query: route.query }">¿Olvidaste tu contraseña?</router-link>
        </div>
      </ion-card-content>
    </ion-card>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonSpinner,
  IonText,
} from '@ionic/vue';
import { logoFacebook, logoGoogle } from 'ionicons/icons';
import AuthLayout from '@/layouts/AuthLayout.vue';
import DemoModeNotice from '@/components/DemoModeNotice.vue';
import { useAuthStore } from '@/stores/auth';
import type { SocialProvider } from '@/services/auth';
import { getAuthErrorMessage, isValidEmail } from '@/utils/authErrors';
import { safeRedirect } from '@/router/redirect';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

// Tras entrar, vuelve a la página protegida que se pidió (?redirect=) o al inicio
const goAfterLogin = () => router.replace(safeRedirect(route.query.redirect, '/home'));

const run = async (action: () => Promise<void>) => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await action();
    password.value = '';
    goAfterLogin();
  } catch (error) {
    errorMessage.value = getAuthErrorMessage(error, 'No se pudo iniciar sesión. Inténtalo de nuevo.');
  } finally {
    loading.value = false;
  }
};

const handleLogin = () => {
  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Introduce tu correo y tu contraseña.';
    return;
  }
  if (!isValidEmail(email.value)) {
    errorMessage.value = 'El correo electrónico no es válido.';
    return;
  }
  return run(() => authStore.login(email.value, password.value));
};

const signInWithSocial = (provider: SocialProvider) => run(() => authStore.loginWithSocial(provider));
</script>
