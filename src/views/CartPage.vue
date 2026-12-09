<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar>
        <ion-title>Carrito de Compras</ion-title>
      </ion-toolbar>
    </AppHeader>

    <ion-content>
      <div class="cart-container">
        <div v-if="cartStore.items.length > 0">
          <div 
            v-for="item in cartStore.items" 
            :key="`${item.id}-${item.selectedSize}`"
            class="cart-item"
          >
            <img :src="item.image" :alt="item.name" class="product-image" />
            <div class="product-info">
              <h2 class="product-title">{{ item.name }}</h2>
              <p class="product-price">{{ formatPrice(item.price) }}</p>
              <p>Talla: {{ item.selectedSize }}</p>
              <div class="qty" role="group" :aria-label="`Cantidad de ${item.name}`">
                <button
                  type="button"
                  aria-label="Quitar una unidad"
                  @click="cartStore.setQuantity(item.id, item.selectedSize, item.quantity - 1)"
                >
                  <ion-icon :icon="removeOutline" aria-hidden="true" />
                </button>
                <span aria-live="polite">{{ item.quantity }}</span>
                <button
                  type="button"
                  aria-label="Añadir una unidad"
                  @click="cartStore.setQuantity(item.id, item.selectedSize, item.quantity + 1)"
                >
                  <ion-icon :icon="addOutline" aria-hidden="true" />
                </button>
              </div>
            </div>
            <ion-button
              fill="clear"
              class="remove-button"
              :aria-label="`Eliminar ${item.name} del carrito`"
              @click="cartStore.removeItem(item.id, item.selectedSize)"
            >
              <ion-icon slot="icon-only" :icon="trashOutline" />
            </ion-button>
          </div>
          <div class="total-section">
            <p class="total-text">Total: {{ formatPrice(cartStore.totalPrice) }}</p>
            <p v-if="!authStore.isAuthenticated" class="login-hint">Inicia sesión para completar la compra.</p>

            <ion-button expand="full" class="checkout-button" :disabled="placing" @click="handleCheckout">
              {{ authStore.isAuthenticated ? `Pagar (${formatPrice(cartStore.totalPrice)})` : 'Iniciar sesión y pagar' }}
            </ion-button>
          </div>
        </div>
        <div v-else class="empty-cart">
          <p>Tu carrito está vacío</p>
          <ion-button router-link="/catalog">Ver la colección</ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { IonButton, IonContent, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { addOutline, removeOutline, trashOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useOrdersStore, type Order } from '@/stores/orders';
import { useAuthStore } from '@/stores/auth';
import { formatPrice } from '@/utils/format';

const cartStore = useCartStore();
const router = useRouter();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();
const placing = ref(false);

const handleCheckout = async () => {
  // El pedido queda asociado a una cuenta: sin sesión se pide iniciarla y se vuelve aquí
  if (!authStore.isAuthenticated) {
    router.push({ path: '/login', query: { redirect: '/cart' } });
    return;
  }
  if (!cartStore.items.length || placing.value) return;

  placing.value = true;
  try {
    const order: Order = {
      id: `ORD-${Date.now()}`,
      userId: authStore.currentUser?.uid,
      date: new Date().toISOString(),
      items: cartStore.items.map((item) => ({ ...item })),
      total: cartStore.totalPrice,
      paymentMethod: 'Tarjeta de crédito **** 1234',
      shippingAddress: authStore.currentUser?.address || 'No especificada',
    };
    ordersStore.addOrder(order);
    cartStore.clearCart();
    await router.push({ path: '/checkout', query: { id: order.id } });
  } finally {
    placing.value = false;
  }
};
</script>

<style scoped>
.cart-container {
  padding: 16px;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e0e0e0;
  padding: 8px 0;
  margin-bottom: 8px;
}

.product-image {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
}

.product-info {
  flex-grow: 1;
  margin: 0 12px;
}

.product-title {
  font-size: 1rem;
  font-weight: 500;
  margin: 0;
}

.product-price {
  color: #5A24D1;
  font-weight: 700;
  margin: 4px 0 0 0;
}

.total-section {
  margin-top: 16px;
  text-align: right;
}

.total-text {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.checkout-button {
  --background: #5A24D1;
  --color: white;
}

.empty-cart {
  text-align: center;
  color: var(--ion-color-medium);
  padding: 20px;
}

.remove-button {
  --color: var(--ion-color-danger);
  margin-left: 8px;
}

.qty {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 4px;
  padding: 2px 6px;
  border: 1px solid rgba(75, 26, 122, 0.2);
  border-radius: 999px;
}

.qty button {
  display: inline-flex;
  padding: 4px;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}

.login-hint {
  margin: 0 0 8px;
  color: var(--ion-color-medium);
}
</style>