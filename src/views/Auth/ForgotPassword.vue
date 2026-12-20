<template>
  <AuthLayout>
    <ion-card class="auth-card">
      <ion-card-header>
        <ion-card-title class="text-primary">Recuperar contraseña</ion-card-title>
        <ion-card-subtitle>Te enviaremos un enlace para restablecerla</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <DemoModeNotice />

        <form class="auth-form" novalidate @submit.prevent="sendResetEmail">
          <ion-item>
            <ion-input
              v-model="email"
              label="Correo electrónico"
              label-placement="stacked"
              type="email"
              autocomplete="email"
              inputmode="email"
              placeholder="tucorreo@ejemplo.com"
              required
            />
          </ion-item>

          <ion-text v-if="errorMessage" color="danger">
            <p class="auth-message" role="alert">{{ errorMessage }}</p>
          </ion-text>
          <ion-text v-if="successMessage" color="success">
            <p class="auth-message" role="status">{{ successMessage }}</p>
          </ion-text>

          <ion-button class="auth-submit" type="submit" expand="block" :disabled="loading || !email.trim()">
            <ion-spinner v-if="loading" name="crescent" />
            <span v-else>Enviar enlace</span>
          </ion-button>
        </form>

        <div class="auth-links">
          <router-link :to="{ path: '/login', query: route.query }">Volver a iniciar sesión</router-link>
        </div>
      </ion-card-content>
    </ion-card>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonInput,
  IonItem,
  IonSpinner,
  IonText,
} from '@ionic/vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import DemoModeNotice from '@/components/DemoModeNotice.vue';
import { useAuthStore } from '@/stores/auth';
import { getAuthErrorMessage, isValidEmail } from '@/utils/authErrors';

const route = useRoute();
const authStore = useAuthStore();
const email = ref('');
const loading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const sendResetEmail = async () => {
  successMessage.value = '';
  errorMessage.value = '';
  if (!isValidEmail(email.value)) {
    errorMessage.value = 'El correo electrónico no es válido.';
    return;
  }

  loading.value = true;
  try {
    await authStore.resetPassword(email.value);
    // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados
    successMessage.value = authStore.isDemoMode
      ? 'En modo demo no se envían correos. Configura Firebase para recuperar contraseñas.'
      : 'Si existe una cuenta con ese correo, recibirás un enlace en unos minutos.';
  } catch (error) {
    errorMessage.value = getAuthErrorMessage(error, 'No se pudo enviar el correo. Inténtalo de nuevo.');
  } finally {
    loading.value = false;
  }
};
</script>
