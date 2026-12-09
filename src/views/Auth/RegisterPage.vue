<template>
  <AuthLayout>
    <ion-card class="auth-card">
      <ion-card-header>
        <ion-card-title class="text-primary">Crear cuenta</ion-card-title>
        <ion-card-subtitle>Únete a nuestra comunidad</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <DemoModeNotice />

        <form class="auth-form" novalidate @submit.prevent="handleRegister">
          <ion-item>
            <ion-input v-model="name" label="Nombre completo" label-placement="stacked" autocomplete="name" required />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="email"
              label="Correo electrónico"
              label-placement="stacked"
              type="email"
              autocomplete="email"
              inputmode="email"
              required
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="password"
              label="Contraseña"
              label-placement="stacked"
              type="password"
              autocomplete="new-password"
              :helper-text="`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`"
              required
            >
              <ion-input-password-toggle slot="end" />
            </ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="confirmPassword"
              label="Confirmar contraseña"
              label-placement="stacked"
              type="password"
              autocomplete="new-password"
              required
            />
          </ion-item>

          <ion-text v-if="errorMessage" color="danger">
            <p class="auth-message" role="alert">{{ errorMessage }}</p>
          </ion-text>

          <ion-button class="auth-submit" type="submit" expand="block" :disabled="loading">
            <ion-spinner v-if="loading" name="crescent" />
            <span v-else>Registrarse</span>
          </ion-button>
        </form>

        <div class="auth-links">
          <span>¿Ya tienes cuenta?</span>
          <router-link :to="{ path: '/login', query: route.query }">Inicia sesión</router-link>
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
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonSpinner,
  IonText,
} from '@ionic/vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import DemoModeNotice from '@/components/DemoModeNotice.vue';
import { useAuthStore } from '@/stores/auth';
import { MIN_PASSWORD_LENGTH, getAuthErrorMessage, isValidEmail } from '@/utils/authErrors';
import { safeRedirect } from '@/router/redirect';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const errorMessage = ref('');

const validate = (): string => {
  if (!name.value.trim() || !email.value.trim() || !password.value) return 'Completa todos los campos.';
  if (!isValidEmail(email.value)) return 'El correo electrónico no es válido.';
  if (password.value.length < MIN_PASSWORD_LENGTH)
    return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  if (password.value !== confirmPassword.value) return 'Las contraseñas no coinciden.';
  return '';
};

const handleRegister = async () => {
  errorMessage.value = validate();
  if (errorMessage.value) return;

  loading.value = true;
  try {
    await authStore.register(name.value, email.value, password.value);
    password.value = confirmPassword.value = '';
    router.replace(safeRedirect(route.query.redirect, '/profile'));
  } catch (error) {
    errorMessage.value = getAuthErrorMessage(error, 'No se pudo crear la cuenta. Inténtalo de nuevo.');
  } finally {
    loading.value = false;
  }
};
</script>
