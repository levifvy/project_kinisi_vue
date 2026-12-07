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
              <p class="product-price">€ {{ item.price.toFixed(2) }}</p>
              <p>Cantidad: {{ item.quantity }}</p>
              <p>Talla: {{ item.selectedSize }}</p>
            </div>
            <ion-button 
              fill="clear" 
              @click="cartStore.removeItem(item.id, item.selectedSize)"
              class="remove-button"
            >
              ❌
            </ion-button>
          </div>
          <div class="total-section">
            <p class="total-text">Total: € {{ cartStore.totalPrice.toFixed(2) }}</p>
            
            <ion-button 
              expand="full" 
              class="checkout-button"
              @click="handleCheckout"
            >
              Pagar (€ {{ cartStore.totalPrice.toFixed(2) }})
            </ion-button>
          </div>
        </div>
        <p v-else class="empty-cart">Tu carrito está vacío</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
import {
  IonPage, IonToolbar, IonTitle,
  IonContent, IonButton
} from '@ionic/vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useOrdersStore } from '@/stores/orders';
import type { Order } from '@/stores/orders';
import { useAuthStore } from '@/stores/auth';

const cartStore = useCartStore();
const router = useRouter();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();

const handleCheckout = () => {
  const order: Order = {
    id: `ORD-${Date.now()}`,
    date: new Date().toISOString(),
    items: cartStore.items.map(item => ({ ...item })),
    total: cartStore.totalPrice,
    paymentMethod: 'Tarjeta crédito **** 1234',
    shippingAddress: authStore.currentUser?.address || 'No especificada'
  };

  ordersStore.addOrder(order);
  cartStore.clearCart();
  router.push('/checkout');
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
  color: #666;
  padding: 20px;
}

.remove-button {
  --color: #ff4444;
  margin-left: 8px;
}
</style>