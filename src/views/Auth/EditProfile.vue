<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/profile" />
        </ion-buttons>
        <ion-title>Editar perfil</ion-title>
      </ion-toolbar>
    </AppHeader>

    <ion-content class="k-page">
      <PageShell>
        <div class="k-container">
          <ion-card class="auth-card">
            <ion-card-content>
              <form class="auth-form" novalidate @submit.prevent="handleSave">
                <ion-item>
                  <ion-input v-model="form.displayName" label="Nombre" label-placement="stacked" autocomplete="name" />
                </ion-item>
                <ion-item>
                  <ion-input
                    v-model="form.photoURL"
                    label="URL de la foto de perfil"
                    label-placement="stacked"
                    type="url"
                    inputmode="url"
                    placeholder="https://..."
                  />
                </ion-item>
                <ion-item>
                  <ion-input
                    v-model="form.phoneNumber"
                    label="Teléfono"
                    label-placement="stacked"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                  />
                </ion-item>
                <ion-item>
                  <ion-textarea
                    v-model="form.address"
                    label="Dirección de envío"
                    label-placement="stacked"
                    autocomplete="street-address"
                    :auto-grow="true"
                    :rows="2"
                  />
                </ion-item>

                <ion-text v-if="errorMessage" color="danger">
                  <p class="auth-message" role="alert">{{ errorMessage }}</p>
                </ion-text>

                <ion-button class="auth-submit" type="submit" expand="block" :disabled="loading">
                  <ion-spinner v-if="loading" name="crescent" />
                  <span v-else>Guardar cambios</span>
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
import { reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonInput,
  IonItem,
  IonPage,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  toastController,
} from '@ionic/vue';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { useAuthStore, type ProfileForm } from '@/stores/auth';
import { getAuthErrorMessage } from '@/utils/authErrors';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive<ProfileForm>({ displayName: '', photoURL: '', phoneNumber: '', address: '' });
const loading = ref(false);
const errorMessage = ref('');

// Rellena el formulario con los datos del usuario al entrar en la página
// (Ionic reutiliza la vista, así que se repite en cada visita)
const fillForm = () => {
  const user = authStore.currentUser;
  form.displayName = user?.displayName ?? '';
  form.photoURL = user?.photoURL ?? '';
  form.phoneNumber = user?.phoneNumber ?? '';
  form.address = user?.address ?? '';
  errorMessage.value = '';
};
onIonViewWillEnter(fillForm);
// Si la sesión se restaura después de montar la vista, se rellena entonces
watch(() => authStore.currentUser?.uid, fillForm, { immediate: true });

const isValidUrl = (value: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const handleSave = async () => {
  errorMessage.value = '';
  if (form.photoURL.trim() && !isValidUrl(form.photoURL.trim())) {
    errorMessage.value = 'La URL de la foto debe empezar por http:// o https://';
    return;
  }

  loading.value = true;
  try {
    await authStore.updateProfile(form);
    const toast = await toastController.create({ message: 'Perfil actualizado', duration: 2000, color: 'success' });
    await toast.present();
    router.replace('/profile');
  } catch (error) {
    errorMessage.value = getAuthErrorMessage(error, 'No se pudieron guardar los cambios.');
  } finally {
    loading.value = false;
  }
};
</script>
