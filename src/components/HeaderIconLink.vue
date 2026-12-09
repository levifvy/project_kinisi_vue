<template>
  <router-link
    :to="to"
    class="header-icon"
    :class="{ active: isActive, bump }"
    :aria-label="ariaLabel"
    :title="label"
    :aria-current="isActive ? 'page' : undefined"
  >
    <ion-icon :icon="isActive && activeIcon ? activeIcon : icon" aria-hidden="true" />
    <span v-if="count" class="badge" aria-hidden="true">{{ count > 99 ? '99+' : count }}</span>
  </router-link>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { IonIcon } from '@ionic/vue';

/**
 * Acceso con icono de la cabecera (carrito, deseos...) con contador opcional.
 * El contador se anima al aumentar, como confirmación visual.
 */
const props = withDefaults(
  defineProps<{
    to: string;
    icon: string;
    /** Icono relleno que se muestra cuando la página está activa */
    activeIcon?: string;
    label: string;
    count?: number;
    /** Nombre en singular y plural del contenido, para lectores de pantalla */
    unit?: [string, string];
  }>(),
  { count: 0, activeIcon: undefined, unit: () => ['artículo', 'artículos'] },
);

const route = useRoute();
const isActive = computed(() => route.path === props.to);

const ariaLabel = computed(() =>
  props.count ? `${props.label}, ${props.count} ${props.count === 1 ? props.unit[0] : props.unit[1]}` : props.label,
);

const bump = ref(false);
watch(
  () => props.count,
  (now, before) => {
    if (now > before) {
      bump.value = false;
      requestAnimationFrame(() => (bump.value = true));
    }
  },
);
</script>

<style scoped>
.header-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  color: inherit;
  font-size: 1.4rem;
  text-decoration: none;
  transition: background 0.15s ease;
}

.header-icon:hover,
.header-icon.active {
  background: rgba(255, 255, 255, 0.14);
}

.header-icon:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.badge {
  position: absolute;
  top: 3px;
  right: 1px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ff5fa2;
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  box-shadow: 0 0 0 2px var(--ion-color-primary);
}

.bump .badge {
  animation: bump 0.4s ease;
}

@keyframes bump {
  40% {
    transform: scale(1.35);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bump .badge {
    animation: none;
  }
}
</style>
