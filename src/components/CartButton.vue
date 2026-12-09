<template>
  <router-link
    to="/cart"
    class="cart-button"
    :class="{ active: route.path === '/cart', bump }"
    :aria-label="cart.totalItems ? `Carrito, ${cart.totalItems} ${cart.totalItems === 1 ? 'artículo' : 'artículos'}` : 'Carrito vacío'"
    title="Carrito"
  >
    <ion-icon :icon="bagHandleOutline" aria-hidden="true" />
    <span v-if="cart.totalItems" class="badge" aria-hidden="true">{{ cart.totalItems > 99 ? '99+' : cart.totalItems }}</span>
  </router-link>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { IonIcon } from '@ionic/vue';
import { bagHandleOutline } from 'ionicons/icons';
import { useCartStore } from '@/stores/cart';

const route = useRoute();
const cart = useCartStore();

// Pequeña animación cuando se añade algo, como confirmación visual
const bump = ref(false);
watch(
  () => cart.totalItems,
  (now, before) => {
    if (now > before) {
      bump.value = false;
      requestAnimationFrame(() => (bump.value = true));
    }
  },
);
</script>

<style scoped>
.cart-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  color: inherit;
  font-size: 1.45rem;
  text-decoration: none;
  transition: background 0.15s ease;
}

.cart-button:hover,
.cart-button.active {
  background: rgba(255, 255, 255, 0.14);
}

.cart-button:focus-visible {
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
