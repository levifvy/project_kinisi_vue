<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar class="header-gradient">
        <ion-buttons slot="start">
          <ion-button @click="goBack" class="nav-button">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title class="header-title">Detalles del Producto</ion-title>
      </ion-toolbar>
    </AppHeader>

    <ion-content>
      <div class="content-container">
        <div v-if="product" class="product-detail-container">
          <!-- Sección Principal -->
          <div class="main-content-wrapper">
            <!-- Columna Imagen -->
            <div class="image-section">
              <div class="image-container">
                <img :src="product.image" :alt="product.name" class="product-image">
              </div>
            </div>

            <!-- Columna Detalles -->
            <div class="details-section">
              <h1 class="product-name">{{ product.name }}</h1>
              
              <div class="price-section">
                <span class="product-price">€ {{ product.price.toFixed(2) }}</span>
                <span class="product-category">{{ product.category }}</span>
              </div>

              <div class="description-section">
                <h3 class="section-title">Descripción</h3>
                <p class="product-description">{{ product.description }}</p>
              </div>
            </div>
          </div>

          <!-- Selectores de Talla y Cantidad -->
          <div class="selection-container">
            <div class="selection-wrapper">
              <div class="size-selector">
                <ion-select
                  v-model="selectedSize"
                  placeholder="Seleccione talla"
                  interface="action-sheet"
                  class="custom-select"
                >
                  <ion-select-option 
                    v-for="size in product.sizes" 
                    :key="size" 
                    :value="size"
                  >
                    {{ size }}
                  </ion-select-option>
                </ion-select>
              </div>

              <div class="quantity-selector">
                <div class="quantity-controls">
                  <ion-button 
                    fill="clear" 
                    @click="adjustQuantity(-1)" 
                    :disabled="quantity <= 1"
                    class="quantity-button"
                  >
                    -
                  </ion-button>
                  <span class="quantity-display">{{ quantity }}</span>
                  <ion-button 
                    fill="clear" 
                    @click="adjustQuantity(1)" 
                    class="quantity-button"
                  >
                    +
                  </ion-button>
                </div>
              </div>
            </div>
          </div>

          <!-- Botón de Acción -->
          <ion-button 
            expand="block" 
            @click="addToCart"
            :disabled="!selectedSize"
            class="add-to-cart-button"
          >
            <ion-icon :icon="bagAddOutline" class="button-icon"></ion-icon>
            Añadir al Carrito ({{ quantity }})
          </ion-button>
        </div>

        <!-- Mensaje de producto no encontrado -->
        <div v-else class="not-found-container">
          <div class="error-message">
            <ion-icon :icon="alertCircle" class="error-icon"></ion-icon>
            <h2 class="error-title">Producto no encontrado</h2>
            <ion-button 
              @click="goBack" 
              fill="clear" 
              class="back-button"
            >
              Volver al catálogo
            </ion-button>
          </div>
        </div>
      </div>

      <FooterCustom class="global-footer" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { 
  IonPage, IonToolbar, IonTitle, IonContent, 
  IonButton, IonButtons, IonIcon, IonSelect, IonSelectOption 
} from '@ionic/vue';
import { arrowBackOutline, alertCircle, bagAddOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { alertController } from '@ionic/vue';
import { products } from '@/data/products';
import type { Product, CartItem } from '@/types';
import FooterCustom from '@/layouts/partials/AppFooter.vue';

const router = useRouter();
const route = useRoute();
const cartStore = useCartStore();

const product = ref<Product | null>(null);
const selectedSize = ref<string>('');
const quantity = ref<number>(1);

onMounted(() => {
  const productId = Number(route.params.id);
  product.value = products.find(p => p.id === productId) || null;
  // Las prendas de talla única no obligan a elegir nada, igual que en el catálogo
  if (product.value?.sizes.length === 1) selectedSize.value = product.value.sizes[0];
});

const adjustQuantity = (delta: number) => {
  quantity.value = Math.max(1, quantity.value + delta);
};

const addToCart = async () => {
  if (!selectedSize.value) {
    const alert = await alertController.create({
      header: 'Selección requerida',
      message: 'Por favor seleccione una talla',
      buttons: ['OK']
    });
    return alert.present();
  }

  if (product.value) {
    const cartItem: CartItem = {
      ...product.value,
      quantity: quantity.value,
      selectedSize: selectedSize.value
    };

    cartStore.addItem(cartItem);

    const alert = await alertController.create({
      header: '¡Producto añadido!',
      message: `${product.value.name} (Talla: ${selectedSize.value}) x${quantity.value} agregado al carrito`,
      buttons: [{
        text: 'Continuar comprando',
        handler: () => router.replace({ name: 'CatalogPage' })
      }, {
        text: 'Ver carrito',
        handler: () => router.replace({ name: 'CartPage' })
      }]
    });
    
    await alert.present();
  }
};

const goBack = () => {
  router.replace({ name: 'CatalogPage' });
};
</script>

<style scoped>
/* Estilos generales */
.content-container {
  background-color: #f9fafb;
  min-height: 100vh;
}

.product-detail-container {
  max-width: 1536px;
  margin: 0 auto;
  padding: 1rem 1rem 2rem;
}

/* Header */
.header-gradient {
  background: linear-gradient(135deg, #5A24D1 0%, #C75AEF 100%);
}

.header-title {
  font-weight: 700;
  color: white;
  font-size: 1.25rem;
}

.nav-button {
  color: white;
  transition: color 0.3s ease;
}

.nav-button:hover {
  color: #D9D4FF;
}

/* Sección principal */
.main-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

@media (min-width: 1024px) {
  .main-content-wrapper {
    flex-direction: row;
    gap: 3rem;
  }
}

.image-section {
  flex: 1;
  max-width: 672px;
}

.image-container {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  border: 1px solid #9D85FF;
}

.product-image {
  width: 100%;
  height: 320px;
  object-fit: contain;
  border-radius: 0.75rem;
}

.details-section {
  flex: 1;
}

@media (min-width: 1024px) {
  .details-section {
    padding-left: 2rem;
  }
}

.product-name {
  color: #651076;
  font-size: 1.875rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}

@media (min-width: 1024px) {
  .product-name {
    font-size: 2.25rem;
  }
}

.price-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.product-price {
  color: #5A24D1;
  font-size: 1.5rem;
  font-weight: 700;
}

.product-category {
  color: #5A24D1;
  background-color: #D9D4FF;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
}

.description-section {
  margin-bottom: 2rem;
}

.section-title {
  color: #5A24D1;
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
}

.product-description {
  color: #374151;
  line-height: 1.625;
}

/* Selectores */
.selection-container {
  margin-top: 2rem;
  max-width: 896px;
  margin-left: auto;
  margin-right: auto;
}

.selection-wrapper {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  border: 1px solid #9D85FF;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@media (min-width: 640px) {
  .selection-wrapper {
    flex-direction: row;
  }
}

.size-selector {
  flex: 1;
}

.custom-select {
  width: 100%;
}

.quantity-selector {
  flex: 1;
}

.quantity-controls {
  display: flex;
  align-items: center;
  background-color: #f3f4f6;
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
}

.quantity-button {
  color: #5A24D1;
  padding: 0;
  transition: color 0.3s ease;
}

.quantity-button:hover {
  color: #8F29A9;
}

.quantity-display {
  margin: 0 0.75rem;
  font-weight: 600;
  color: #5A24D1;
}

/* Botón principal */
.add-to-cart-button {
  background: linear-gradient(135deg, #5A24D1 0%, #8F29A9 100%);
  border-radius: 0.75rem;
  padding-top: 1rem;
  padding-bottom: 1rem;
  margin-top: 2rem;
  max-width: 896px;
  margin-left: auto;
  margin-right: auto;
  font-weight: 600;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.add-to-cart-button:hover {
  transform: scale(1.05);
}

.button-icon {
  margin-right: 0.5rem;
  font-size: 1.125rem;
}

/* Error */
.not-found-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.error-message {
  background-color: #fef2f2;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  border: 1px solid #fee2e2;
  text-align: center;
  max-width: 512px;
}

.error-icon {
  color: #ef4444;
  font-size: 2.25rem;
  margin-bottom: 1rem;
}

.error-title {
  color: #111827;
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.back-button {
  color: #5A24D1;
  font-weight: 500;
  transition: color 0.3s ease;
}

.back-button:hover {
  color: #8F29A9;
}

/* Responsive */
@media (max-width: 768px) {
  .product-image {
    height: 300px;
  }
  
  .selection-wrapper {
    flex-direction: column;
  }
  
  .quantity-controls {
    justify-content: center;
  }
}
</style>