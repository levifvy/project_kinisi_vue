<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar>
        <ion-title>Lista de deseos</ion-title>
      </ion-toolbar>
    </AppHeader>

    <ion-content class="ion-padding">
      <div class="wishlist">
        <ul v-if="items.length" class="wish-grid">
          <li v-for="product in items" :key="product.id" class="wish-card">
            <router-link :to="{ name: 'ProductDetail', params: { id: product.id } }" class="wish-link">
              <img :src="product.image" :alt="product.name" class="wish-img" loading="lazy" />
              <div class="wish-info">
                <span class="wish-category">{{ product.category }}</span>
                <h2 class="wish-name">{{ product.name }}</h2>
                <span class="wish-price">{{ formatPrice(product.price) }}</span>
              </div>
            </router-link>
            <div class="wish-actions">
              <ion-button size="small" :router-link="`/product/${product.id}`">Elegir talla</ion-button>
              <ion-button
                size="small"
                fill="clear"
                color="medium"
                :aria-label="`Quitar ${product.name} de la lista`"
                @click="wishlist.remove(product.id)"
              >
                <ion-icon slot="icon-only" :icon="trashOutline" />
              </ion-button>
            </div>
          </li>
        </ul>

        <div v-else class="empty">
          <ion-icon :icon="heartOutline" class="empty-icon" aria-hidden="true" />
          <h2>Tu lista de deseos está vacía</h2>
          <p>Pulsa el corazón de cualquier prenda para guardarla aquí.</p>
          <ion-button router-link="/catalog">Ver la colección</ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonButton, IonContent, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { heartOutline, trashOutline } from 'ionicons/icons';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { useWishlistStore } from '@/stores/wishlist';
import { products } from '@/data/products';
import type { Product } from '@/types';
import { formatPrice } from '@/utils/format';

const wishlist = useWishlistStore();

// Se conserva el orden de la lista (último guardado primero) y se ignoran ids que ya no existan
const items = computed(() =>
  wishlist.ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)),
);
</script>

<style scoped>
.wishlist {
  max-width: 1100px;
  margin: 0 auto;
}

.wish-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.25rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wish-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(75, 26, 122, 0.12);
  border-radius: 16px;
  background: var(--ion-card-background, var(--ion-background-color));
}

.wish-link {
  color: inherit;
  text-decoration: none;
}

.wish-img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
}

.wish-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.75rem 1rem 0;
}

.wish-category {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ion-color-medium);
}

.wish-name {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.wish-price {
  font-weight: 700;
  color: var(--ion-color-primary);
}

.wish-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem 0.75rem;
}

.empty {
  text-align: center;
  padding: 3rem 1rem;
}

.empty-icon {
  font-size: 3.5rem;
  color: var(--ion-color-secondary);
}

.empty p {
  color: var(--ion-color-medium);
}
</style>
