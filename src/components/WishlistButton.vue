<template>
  <button
    type="button"
    class="wishlist-btn"
    :class="{ active: saved }"
    :aria-pressed="saved"
    :aria-label="saved ? `Quitar ${productName} de la lista de deseos` : `Guardar ${productName} en la lista de deseos`"
    :title="saved ? 'Quitar de deseos' : 'Guardar en deseos'"
    @click.stop.prevent="wishlist.toggle(productId)"
  >
    <ion-icon :icon="saved ? heart : heartOutline" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonIcon } from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';
import { useWishlistStore } from '@/stores/wishlist';

const props = defineProps<{ productId: number; productName: string }>();

const wishlist = useWishlistStore();
const saved = computed(() => wishlist.has(props.productId));
</script>

<style scoped>
.wishlist-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border: 1px solid rgba(75, 26, 122, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #4b1a7a;
  font-size: 1.3rem;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    color 0.15s ease,
    background 0.15s ease;
}

.wishlist-btn:hover {
  transform: scale(1.06);
}

.wishlist-btn:focus-visible {
  outline: 3px solid #c75aef;
  outline-offset: 2px;
}

.wishlist-btn.active {
  color: #d6336c;
  border-color: rgba(214, 51, 108, 0.35);
}
</style>
