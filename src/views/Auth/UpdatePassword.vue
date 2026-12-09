<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/profile" />
        </ion-buttons>
        <ion-title>Cambiar contraseña</ion-title>
      </ion-toolbar>
    </AppHeader>

    <ion-content class="k-page">
      <PageShell>
        <div class="k-container">
          <ion-card class="auth-card">
            <ion-card-content>
              <form class="auth-form" novalidate @submit.prevent="handleSubmit">
                <ion-item>
                  <ion-input
                    v-model="currentPassword"
                    label="Contraseña actual"
                    label-placement="stacked"
                    type="password"
                    autocomplete="current-password"
                    required
                  >
                    <ion-input-password-toggle slot="end" />
                  </ion-input>
                </ion-item>
                <ion-item>
                  <ion-input
                    v-model="newPassword"
                    label="Nueva contraseña"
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
                    label="Repite la nueva contraseña"
                    label-placement="stacked"
                    type="password"
                    autocomplete="new-password"
                    required
                  />
                </ion-item>

                <ion-text v-if="errorMessage" color="danger">
                  <p class="auth-message" role="alert">{{ errorMessage }}</p>
                </ion-text>
                <ion-text v-if="successMessage" color="success">
                  <p class="auth-message" role="status">{{ successMessage }}</p>
                </ion-text>

                <ion-button class="auth-submit" type="submit" expand="block" :disabled="loading">
                  <ion-spinner v-if="loading" name="crescent" />
                  <span v-else>Guardar contraseña</span>
                </ion-button>
              </form>
            </ion-card-content>
          </ion-card>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { ref } from 'vue';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { useAuthStore } from '@/stores/auth';
import { MIN_PASSWORD_LENGTH, getAuthErrorMessage } from '@/utils/authErrors';

const authStore = useAuthStore();
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const handleSubmit = async () => {
  successMessage.value = '';
  errorMessage.value = '';
  if (!currentPassword.value || !newPassword.value) {
    errorMessage.value = 'Completa todos los campos.';
    return;
  }
  if (newPassword.value.length < MIN_PASSWORD_LENGTH) {
    errorMessage.value = `La nueva contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Las contraseñas nuevas no coinciden.';
    return;
  }

  loading.value = true;
  try {
    await authStore.changePassword(currentPassword.value, newPassword.value);
    currentPassword.value = newPassword.value = confirmPassword.value = '';
    successMessage.value = 'Contraseña actualizada correctamente.';
  } catch (error) {
    errorMessage.value = getAuthErrorMessage(error, 'No se pudo cambiar la contraseña.');
  } finally {
    loading.value = false;
  }
};
</script>
