<template>
  <ol class="steps" aria-label="Pasos de la compra">
    <li
      v-for="(step, index) in steps"
      :key="step"
      :class="{ done: index + 1 < current, current: index + 1 === current }"
      :aria-current="index + 1 === current ? 'step' : undefined"
    >
      <span class="dot" aria-hidden="true">
        <ion-icon v-if="index + 1 < current" :icon="checkmark" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="label">{{ step }}</span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { checkmark } from 'ionicons/icons';

defineProps<{ current: 1 | 2 | 3 }>();
const steps = ['Carrito', 'Envío y pago', 'Confirmación'];
</script>

<style scoped>
.steps {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.75rem;
  padding: 0;
  list-style: none;
}

.steps li {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  color: var(--k-muted);
  font-size: 0.85rem;
  font-weight: 600;
}

.steps li:not(:last-child)::after {
  content: '';
  flex: 1;
  height: 2px;
  margin-left: 0.25rem;
  border-radius: 2px;
  background: var(--k-border);
}

.steps li.done::after {
  background: var(--k-accent);
}

.dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: 2px solid var(--k-border);
  border-radius: 50%;
  background: var(--k-card);
  font-size: 0.8rem;
}

.done .dot,
.current .dot {
  border-color: var(--k-accent);
  background: var(--k-accent);
  color: #fff;
}

.ion-palette-dark .done .dot,
.ion-palette-dark .current .dot {
  color: #1a0b2e;
}

.current {
  color: var(--k-text);
}

@media (max-width: 540px) {
  .steps li:not(.current) .label {
    display: none;
  }
}
</style>
