<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Carrito de Compras</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="cart-container">
        <div v-if="cartStore.items.length > 0">
          <div 
            v-for="(item, index) in cartStore.items" 
            :key="index" 
            class="cart-item"
          >
            <img :src="item.image" class="product-image" />
            <div class="product-info">
              <h2 class="product-title">{{ item?.name }}</h2> <!-- Cambiar title -> name -->
              <p class="product-price">${{ item?.price?.toFixed(2) }}</p>
              <p>Cantidad: {{ item?.quantity }}</p>
              <p>Talla: {{ item?.selectedSize }}</p>
            </div>
            <ion-button 
              fill="clear" 
              @click="cartStore.removeItem(item.id)"
              class="remove-button"
            >
              ❌
            </ion-button>
          </div>
          <div class="total-section">
            <p class="total-text">Total: ${{ cartStore.totalPrice.toFixed(2) }}</p>
            
            <ion-button 
              expand="full" 
              class="checkout-button"
              @click="handleCheckout"
            >
              Pagar (${{ cartStore.totalPrice.toFixed(2) }})
            </ion-button>
          </div>
        </div>
        <p v-else class="empty-cart">Tu carrito está vacío</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, 
  IonContent, IonButton, alertController // 1. Importar alertController
} from '@ionic/vue';
import { useCartStore } from '@/stores/cart';
import { useRouter } from 'vue-router'; // 2. Importar router
import { useOrdersStore } from '@/stores/orders';
import { useAuthStore } from '@/stores/auth';
import type { Order } from '@/stores/orders'; // Importar tipo Order
// Añadir importación de tipo
import type { CartItem } from '@/types';
import type { Product } from '@/types';


const cartStore = useCartStore();
const router = useRouter();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();


const handleCheckout = async () => {
  const order: Order = {
    id: `ORD-${Date.now()}`,
    date: new Date().toISOString(),
    items: [...cartStore.items],
    total: cartStore.totalPrice,
    paymentMethod: 'Tarjeta crédito **** 1234',
    shippingAddress: authStore.currentUser?.address || 'No especificada'
  };

  ordersStore.addOrder(order);
  cartStore.clearCart();
  router.push('/checkout');
};

/*const cartStore = useCartStore();
const router = useRouter(); // 3. Inicializar router
const handleCheckout = async () => {
  const alert = await alertController.create({
    header: '¡Compra Exitosa!',
    message: `Gracias por tu compra de $${cartStore.totalPrice.toFixed(2)}`,
    buttons: [
      {
        text: 'OK',
        handler: () => {
          cartStore.clearCart();
          router.push('/'); // 4. Usar router inicializado
        }
      }
    ]
  });
  await alert.present();
}; */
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