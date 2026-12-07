<!-- src/views/Auth/EditProfile.vue -->
<template>
    <ion-page>
      <AppHeader>
        <ion-toolbar>
          <ion-buttons slot="start">
            <ion-back-button default-href="/profile"></ion-back-button>
          </ion-buttons>
          <ion-title>Editar Perfil</ion-title>
        </ion-toolbar>
      </AppHeader>
  
      <ion-content class="ion-padding">
        <!-- Contenido del formulario de edición -->
        <ion-item>
          <ion-label position="stacked">Nombre</ion-label>
          <ion-input :value="user?.displayName"></ion-input>
        </ion-item>
        
        <ion-button expand="block" class="ion-margin-top">
          Guardar cambios
        </ion-button>
      </ion-content>
    </ion-page>
  </template>
  
  <script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
  import { useAuthStore } from '@/stores/auth';
  import { 
    IonPage, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonItem, IonLabel, IonInput, IonButton
  } from '@ionic/vue';
  
  import { computed } from 'vue';

  const authStore = useAuthStore();
  const user = computed(() => authStore.currentUser);
  </script>