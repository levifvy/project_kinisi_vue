<template>
  <ion-page>
    <AppHeader />

     <!-- Mensaje intermitente -->
     <div v-if="showSizeReminder" class="size-reminder">
      ⚠️ No te olvides de seleccionar una talla de prenda
    </div>

    <ion-content class="main-content">
      <div class="catalog-header">
        <h1 class="brand-title">Κίνηση Collection</h1>
        <div class="category-filters">
          <ion-chip 
            v-for="category in categories" 
            :key="category" 
            :class="{ 'active': selectedCategory === category }"
            @click="selectedCategory = category"
          >
            {{ category }}
          </ion-chip>
        </div>
      </div>
      <div class="noOlvidar">"Selecciona una talla antes de añadir al carrito."</div>
      <ion-grid class="products-grid">
        <ion-row>
          <ion-col 
            v-for="product in filteredProducts" 
            :key="product.id" 
            size="6" 
            size-md="4" 
            size-lg="3"
          >
            <ion-card class="product-card">
              <!-- Área clickable solo para la imagen y título -->
              <div @click="goToProductDetail(product.id)">
                <div class="image-container">
                  <img :src="product.image" alt="Producto" class="product-image" />
                  
                  <!-- Selector de tallas FUERA del área clickable -->
                  <div class="size-selector">
                    <ion-select 
                      v-model="selectedSizes[product.id.toString()]"
                      placeholder="Talla"
                      interface="popover"
                      class="size-dropdown"
                      @click.stop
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
                  
                  <ion-badge class="price-tag">€ {{ product.price.toFixed(2) }}</ion-badge>
                </div>

                <ion-card-header>
                  <ion-card-title class="product-title">{{ product.name }}</ion-card-title>
                  <ion-card-subtitle class="product-category">{{ product.category }}</ion-card-subtitle>
                </ion-card-header>
              </div>

              <div class="quantity-selector">
                <ion-button 
                  fill="clear" 
                  @click.stop="adjustQuantity(product.id, -1)"
                  :disabled="(quantities[product.id] || 1) <= 1"
                >
                  -
                </ion-button>
                <span class="quantity-display">{{ quantities[product.id] || 1 }}</span>
                <ion-button 
                  fill="clear" 
                  @click.stop="adjustQuantity(product.id, 1)"
                >
                  +
                </ion-button>
              </div>

              <ion-button 
                expand="block" 
                class="product-button" 
                @click.stop="addToCart(product)"
                :disabled="!selectedSizes[product.id.toString()] || cartStore.isItemInCart(product.id, selectedSizes[product.id.toString()])"
              >
                <ion-icon :icon="cartStore.isItemInCart(product.id, selectedSizes[product.id.toString()]) ? checkmark : bagAddOutline"></ion-icon>
                {{ cartStore.isItemInCart(product.id, selectedSizes[product.id.toString()]) ? 'En el carrito' : `Añadir al carrito (${quantities[product.id] || 1})` }}
              </ion-button>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
      <FooterCustom class="global-footer" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import {
  IonPage, IonContent, IonGrid, IonRow, IonCol, IonCard, IonCardHeader,
  IonCardTitle, IonCardSubtitle, IonChip, IonBadge, IonIcon, IonButton,
  IonSelect, IonSelectOption, alertController
} from '@ionic/vue';
import { bagAddOutline, checkmark } from 'ionicons/icons';
import { useCartStore } from '@/stores/cart';
import { useRoute, useRouter } from 'vue-router';
import { products } from '@/data/products';
import type { CartItem, Product } from '@/types';
import FooterCustom from '@/layouts/partials/AppFooter.vue';

const router = useRouter();
const route = useRoute();
const cartStore = useCartStore();

const categories = ['Todos', 'Jersey', 'Pantalones', 'Vestidos', 'Camisas', 'Accesorios', 'Zapatos','Sombreros'];
const categoryFromQuery = () => {
  const category = route.query.category;
  return typeof category === 'string' && categories.includes(category) ? category : 'Todos';
};
// Permite llegar desde el inicio con una categoría ya elegida (/catalog?category=Vestidos)
const selectedCategory = ref(categoryFromQuery());
// La página queda en caché: se sincroniza cada vez que se vuelve a /catalog o cambia la consulta
watch([() => route.path, () => route.query.category], () => {
  if (route.path === '/catalog') selectedCategory.value = categoryFromQuery();
});

const selectedSizes = ref<{ [key: string]: string }>({}); // Cambiar number por string

const quantities = ref<{ [key: number]: number }>({});

const filteredProducts = computed(() => {
  return selectedCategory.value === 'Todos' 
    ? products 
    : products.filter(p => p.category === selectedCategory.value);
});

const adjustQuantity = (productId: number, delta: number) => {
  quantities.value[productId] = Math.max(1, (quantities.value[productId] || 1) + delta);
};

const goToProductDetail = (id: number) => {
  const productId = id.toString();
  if (!selectedSizes.value[productId]) { // Solo navega si no hay talla seleccionada
    router.push({ name: 'ProductDetail', params: { id } });
  }
};


// Variables reactivas nuevas
const showSizeReminder = ref(false);
let reminderInterval: number;

// Lógica del mensaje intermitente
const startReminder = () => {
  if (!reminderInterval) {
    reminderInterval = window.setInterval(() => {
      showSizeReminder.value = !showSizeReminder.value;
    }, 2000); // Cambia cada 2 segundos
  }
};

const stopReminder = () => {
  clearInterval(reminderInterval);
  reminderInterval = 0;
  showSizeReminder.value = false;
};


const addToCart = async (product: Product) => {
 
  if (!selectedSizes.value[product.id]) {
    startReminder();
    const alert = await alertController.create({
      header: 'Selección requerida',
      message: 'Debes seleccionar una talla',
      buttons: [{
        text: 'OK',
        handler: () => stopReminder()
      }]
    });
    await alert.present();
    return;
  }
  stopReminder();
  const cartItem: CartItem = {
    ...product,
    quantity: quantities.value[product.id] || 1,
    selectedSize: selectedSizes.value[product.id]
  };

  cartStore.addItem(cartItem);

  const alert = await alertController.create({
    header: '¡Producto añadido!',
    message: `${product.name} (Talla: ${selectedSizes.value[product.id]}) x${quantities.value[product.id] || 1} agregado al carrito`,
    buttons: [
    { text: 'Continuar comprando', role: 'cancel', handler: () => {} },
    { text: 'Ver carrito', handler: () => router.push({ name: 'CartPage' }) }
    ]
  });
  
  await alert.present();
};

// Limpiar al desmontar el componente
onBeforeUnmount(stopReminder);

</script>

<style scoped>
.clickable-area {
  cursor: pointer;
}


.main-content {
  /*--background: linear-gradient(160deg, #5A24D1 0%, #8F29A9 100%); */
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
}

.catalog-header {
  background: #5A24D1;
  padding: 2rem 1rem;
  text-align: center;
}

.brand-title {
  color: #D9D4FF;
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.category-filters {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

ion-chip {
  --background: #8F29A9;
  --color: white;
  transition: all 0.3s ease;
}

ion-chip.active {
  --background: #C75AEF;
  transform: scale(1.1);
}

.products-grid {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.product-card {
  border-radius: 15px;
  overflow: hidden;
  transition: transform 0.3s ease;
  background: white;
  margin: 0;
  height: 100%;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(90, 36, 209, 0.2);
}

.image-container {
  position: relative;
  height: 250px;
  overflow: hidden;
  cursor: pointer;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.price-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #651076;
  color: white;
  font-size: 1.1rem;
  padding: 8px 15px;
  border-radius: 20px;
}

.product-title {
  color: #5A24D1;
  font-size: 1.2rem;
  font-weight: 600;
}

.product-category {
  color: #8F29A9;
  font-size: 0.9rem;
}

.product-button {
  --background: #9D85FF;
  --color: white;
  --border-radius: 0 0 15px 15px;
  margin-top: auto;
}

.product-button:hover {
  --background: #C75AEF;
}

.size-selector {
  pointer-events: auto; /* Asegura que el selector sea interactivo */
  position: absolute;
  bottom: 15px;
  left: 10px;
  z-index: 10; /* Asegura que esté por encima de otros elementos */
}

.size-dropdown {
  --background: rgba(255, 255, 255, 0.9);
  --border-radius: 8px;
  --padding-start: 8px;
  --padding-end: 8px;
}

.quantity-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.quantity-display {
  margin: 0 12px;
  font-weight: 600;
  color: #5A24D1;
}

.clickable-area {
  position: relative; /* Contenedor relativo para posicionamiento absoluto interno */
}

.noOlvidar {
  color: #5A24D1;
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  padding: 1rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  text-align: center; /* Centrar texto */
  max-width: 90%; /* Responsivo */
  width: fit-content; /* Ajuste dinámico */
  margin: 0 auto; /* Centrar horizontalmente */
  display: flex;
  justify-content: center;
  align-items: center;
  border: 2px solid #5A24D1;
  border-radius: 8px;
  background: rgba(90, 36, 209, 0.1);
  animation: blink 1s infinite alternate; /* Intermitencia */
}

@keyframes blink {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0.3;
  }
}

</style>