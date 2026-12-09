<template>
  <ion-page>
    <AppHeader />

    <ion-content class="k-page">
      <PageShell>
        <div class="k-container">
          <template v-if="items.length">
            <h1 class="k-page-title">Lista de deseos</h1>
            <p class="k-page-subtitle">
              {{ items.length }} {{ items.length === 1 ? 'prenda guardada' : 'prendas guardadas' }}
            </p>

            <ul class="wish-grid">
              <li v-for="product in items" :key="product.id" class="wish-card k-card">
                <router-link :to="{ name: 'ProductDetail', params: { id: product.id } }" class="wish-link">
                  <span class="wish-media">
                    <img :src="product.image" :alt="product.name" loading="lazy" />
                    <span class="wish-tag">{{ product.category }}</span>
                  </span>
                  <span class="wish-info">
                    <span class="wish-name">{{ product.name }}</span>
                    <span class="wish-price">{{ formatPrice(product.price) }}</span>
                  </span>
                </router-link>
                <button
                  type="button"
                  class="wish-remove"
                  :aria-label="`Quitar ${product.name} de la lista de deseos`"
                  title="Quitar de deseos"
                  @click="remove(product)"
                >
                  <ion-icon :icon="heart" aria-hidden="true" />
                </button>
                <div class="wish-actions">
                  <router-link :to="`/product/${product.id}`" class="k-btn k-btn-block">
                    <ion-icon :icon="bagAddOutline" aria-hidden="true" />
                    {{ product.sizes.length === 1 ? 'Ver y añadir' : 'Elegir talla' }}
                  </router-link>
                </div>
              </li>
            </ul>
          </template>

          <div v-else class="k-empty k-card">
            <ion-icon :icon="heartOutline" aria-hidden="true" />
            <h2>Tu lista de deseos está vacía</h2>
            <p>Pulsa el corazón de cualquier prenda para guardarla aquí y encontrarla después.</p>
            <router-link to="/catalog" class="k-btn">Descubrir la colección</router-link>
          </div>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { computed } from 'vue';
import { IonContent, IonIcon, IonPage, toastController } from '@ionic/vue';
import { bagAddOutline, heart, heartOutline } from 'ionicons/icons';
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

// Quitar se puede deshacer desde el aviso
const remove = async (product: Product) => {
  wishlist.remove(product.id);
  const toast = await toastController.create({
    message: `${product.name} quitado de tu lista`,
    duration: 3500,
    buttons: [{ text: 'Deshacer', handler: () => wishlist.add(product.id) }],
  });
  await toast.present();
};
</script>

<style scoped>
.wish-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 280px));
  justify-content: center;
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.wish-card {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.2s ease;
}

.wish-card:hover {
  transform: translateY(-3px);
}

.wish-link {
  display: flex;
  flex-direction: column;
  color: var(--k-text);
  text-decoration: none;
}

.wish-media {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
}

.wish-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.wish-card:hover .wish-media img {
  transform: scale(1.04);
}

.wish-tag {
  position: absolute;
  bottom: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(18, 6, 31, 0.7);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.wish-info {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem 1rem 0.4rem;
}

.wish-name {
  font-weight: 700;
}

.wish-price {
  color: var(--k-accent);
  font-weight: 700;
  white-space: nowrap;
}

.wish-remove {
  position: absolute;
  top: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #d6336c;
  font-size: 1.25rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.15s ease;
}

.wish-remove:hover {
  transform: scale(1.08);
}

.wish-remove:focus-visible {
  outline: 3px solid #c75aef;
  outline-offset: 2px;
}

.wish-actions {
  padding: 0.5rem 1rem 1rem;
}

.wish-actions .k-btn {
  min-height: 42px;
  font-size: 0.9rem;
}

@media (max-width: 560px) {
  .wish-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .wish-info {
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.7rem 0.75rem 0.3rem;
  }

  .wish-actions {
    padding: 0.4rem 0.75rem 0.75rem;
  }

  .wish-actions .k-btn {
    padding: 0 0.75rem;
    font-size: 0.82rem;
  }
}
</style>
