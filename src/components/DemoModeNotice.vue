<template>
  <ion-note v-if="authStore.isDemoMode" class="demo-notice" role="status">
    <ion-icon :icon="informationCircleOutline" aria-hidden="true" />
    <span>
      <strong>Modo demo:</strong> Firebase no está configurado, así que las cuentas se guardan solo en
      este navegador. Configura el archivo <code>.env</code> para usar cuentas reales.
    </span>
  </ion-note>
</template>

<script setup lang="ts">
import { IonIcon, IonNote } from '@ionic/vue';
import { informationCircleOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
</script>

<style scoped>
.demo-notice {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  background: rgba(var(--ion-color-warning-rgb), 0.15);
  color: var(--ion-text-color);
  font-size: 0.85rem;
  line-height: 1.4;
}

.demo-notice ion-icon {
  flex-shrink: 0;
  font-size: 1.2rem;
  color: var(--ion-color-warning-shade);
}
</style>
