<template>
    <ion-page class="auth-layout">
      <AppHeader />
      <ion-content class="auth-content">
        <div class="brand-section">
          <ion-img 
            src="/favicon.png" 
            alt="Κίνηση Logo"
            class="logo"
          />
          <h1 class="brand-title">Κίνηση</h1>
          <p class="brand-subtitle">Tu estilo, nuestra pasión</p>
        </div>
  
        <ion-grid class="form-container">
          <ion-row class="ion-justify-content-center">
            <ion-col size="12" size-md="8" size-lg="6">
              <!-- Slot para contenido específico de autenticación -->
              <slot />
            </ion-col>
          </ion-row>
        </ion-grid>

        <!-- El pie va dentro del contenido para que no ocupe media pantalla fija -->
        <AppFooter />
      </ion-content>
    </ion-page>
  </template>
  
  <script setup lang="ts">
  import { 
    IonPage, 
    IonContent, 
    IonGrid, 
    IonRow, 
    IonCol, 
    IonImg 
  } from '@ionic/vue';
  import AppFooter from '@/layouts/partials/AppFooter.vue';
  import AppHeader from '@/layouts/partials/AppHeader.vue';
  </script>
  
  <style scoped>
  .auth-layout {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
  
  .auth-content {
    flex: 1;
    --background: linear-gradient(160deg, var(--ion-color-primary) 0%, var(--ion-color-secondary) 100%);
  }
  
  .brand-section {
    text-align: center;
    padding: 2rem 1rem;
    color: var(--ion-color-light);
  }
  
  .logo {
    width: 80px;
    height: 80px;
    margin: 0 auto 1rem;
  }
  
  .brand-title {
    font-size: 2.5rem;
    margin: 0.5rem 0;
    font-weight: 700;
  }
  
  .brand-subtitle {
    font-size: 1.2rem;
    opacity: 0.9;
  }
  
  .form-container {
    background: var(--ion-background-color);
    border-radius: 30px 30px 0 0;
    padding: 2rem 1rem;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
    min-height: 60vh;
  }
  
  @media (min-width: 768px) {
    .form-container {
      border-radius: 30px;
      margin: 2rem;
      min-height: auto;
    }
  }
  </style>