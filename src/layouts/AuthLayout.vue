<template>
  <ion-page class="auth-layout">
    <AppHeader />
    <ion-content class="auth-content">
      <PageShell>
        <div class="brand-section">
          <LogoKinisi class="logo" :width="240" wordmark-color="#FFFFFF" tagline-color="#F5F3FF" />
          <p class="brand-subtitle">Tu estilo, nuestra pasión</p>
        </div>

        <ion-grid class="form-container">
          <ion-row class="ion-justify-content-center">
            <ion-col size="12" size-md="8" size-lg="6">
              <!-- Contenido específico de cada pantalla de autenticación -->
              <slot />
            </ion-col>
          </ion-row>
        </ion-grid>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { IonCol, IonContent, IonGrid, IonPage, IonRow } from '@ionic/vue';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import LogoKinisi from '@/components/LogoKinisi.vue';
</script>

<style scoped>
.auth-content {
  --background: linear-gradient(160deg, var(--ion-color-primary) 0%, var(--ion-color-secondary) 100%);
}

.brand-section {
  text-align: center;
  padding: 2.5rem 1rem 1.5rem;
  color: var(--ion-color-light);
}

.logo {
  display: block;
  max-width: 80vw;
  height: auto;
  overflow: visible;
  margin: 0 auto 0.75rem;
}

.brand-subtitle {
  margin: 0;
  font-size: 1.1rem;
  opacity: 0.9;
}

.form-container {
  background: var(--ion-background-color);
  border-radius: 30px 30px 0 0;
  padding: 1.5rem 1rem;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  min-height: 60vh;
}

@media (min-width: 768px) {
  .form-container {
    max-width: 960px;
    border-radius: 30px;
    margin: 0 auto 2rem;
    min-height: auto;
  }
}
</style>
