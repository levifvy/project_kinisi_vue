<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar>
        <ion-title>Confirmación de Compra</ion-title>
      </ion-toolbar>
    </AppHeader>

    <ion-content class="ion-padding">
      <div v-if="!order" class="no-order">
        <p>No hay ningún pedido que mostrar.</p>
        <ion-button router-link="/catalog">Ir a la colección</ion-button>
      </div>

      <template v-else>
      <!-- Datos del usuario -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>Datos del Comprador</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-list>
            <ion-item>
              <ion-label>Nombre:</ion-label>
              <ion-text>{{ user?.displayName || 'No registrado' }}</ion-text>
            </ion-item>
            <ion-item>
              <ion-label>Email:</ion-label>
              <ion-text>{{ user?.email || 'No registrado' }}</ion-text>
            </ion-item>
            <ion-item>
              <ion-label>Dirección:</ion-label>
              <ion-text>{{ order.shippingAddress }}</ion-text>
            </ion-item>
          </ion-list>
        </ion-card-content>
      </ion-card>

      <!-- Detalles de pago -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>Detalles del Pago</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-grid class="order-details">
            <ion-row class="header-row">
              <ion-col>Producto</ion-col>
              <ion-col>Código</ion-col>
              <ion-col>Talla</ion-col>
              <ion-col>Cantidad</ion-col>
              <ion-col>Precio Unit.</ion-col>
              <ion-col>Total</ion-col>
            </ion-row>

            <ion-row v-for="item in order.items" :key="`${item.id}-${item.selectedSize}`" class="item-row">
              <ion-col>{{ item.name }}</ion-col>
              <ion-col>#{{ item.id }}</ion-col>
              <ion-col>{{ item.selectedSize }}</ion-col>
              <ion-col>{{ item.quantity }}</ion-col>
              <ion-col>{{ formatPrice(item.price) }}</ion-col>
              <ion-col>{{ formatPrice(item.price * item.quantity) }}</ion-col>
            </ion-row>

            <ion-row class="total-row">
              <ion-col size="2" offset="8">Total General:</ion-col>
              <ion-col size="2">{{ formatPrice(order.total) }}</ion-col>
            </ion-row>
          </ion-grid>

          <div class="payment-method">
            <ion-text color="medium">Método de pago:</ion-text>
            <ion-text>{{ order.paymentMethod }}</ion-text>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-button expand="block" router-link="/profile">
        Ver en Historial de Pedidos
      </ion-button>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { 
  IonPage, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonList, IonItem, IonLabel, IonText, IonGrid, IonRow, IonCol, IonButton
} from '@ionic/vue';
import { useOrdersStore } from '@/stores/orders';
import { useAuthStore } from '@/stores/auth';
import { formatPrice } from '@/utils/format';

const ordersStore = useOrdersStore();
const authStore = useAuthStore();

const route = useRoute();

const user = computed(() => authStore.currentUser);
// Solo se muestran pedidos del usuario actual: el indicado en ?id=... o el más reciente
const userOrders = computed(() => ordersStore.ordersFor(user.value?.uid));
const order = computed(() => userOrders.value.find((o) => o.id === route.query.id) ?? userOrders.value[0]);
</script>

<style scoped>
.no-order {
  text-align: center;
  padding: 3rem 1rem;
}

.order-details {
  margin: 1rem 0;
}

.header-row {
  font-weight: 600;
  border-bottom: 2px solid var(--ion-color-medium);
  padding: 1rem 0;
}

.item-row {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--ion-color-light-shade);
}

.total-row {
  font-weight: 600;
  margin-top: 1rem;
  background: var(--ion-color-light);
}

.payment-method {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--ion-color-medium);
  text-align: right;
}
</style>