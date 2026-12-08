<template>
  <ion-page>
    <AppHeader />

    <ion-content class="catalog">
      <!-- Una sola barra compacta: título + filtros. Se queda fija al hacer scroll -->
      <div class="catalog-bar">
        <div class="bar-inner">
          <div class="bar-heading">
            <h1 class="bar-title">{{ selectedCategory === 'Todos' ? 'Toda la colección' : selectedCategory }}</h1>
            <span class="bar-count">{{ filteredProducts.length }} {{ filteredProducts.length === 1 ? 'prenda' : 'prendas' }}</span>
          </div>

          <div class="filters" role="group" aria-label="Filtrar por categoría">
            <button
              v-for="category in categories"
              :key="category"
              type="button"
              class="filter-chip"
              :class="{ active: selectedCategory === category }"
              :aria-pressed="selectedCategory === category"
              @click="selectCategory(category)"
            >
              {{ category }}
            </button>
          </div>
        </div>
      </div>

      <main class="catalog-body">
        <ul v-if="filteredProducts.length" class="product-grid">
          <li v-for="product in filteredProducts" :key="product.id">
            <article class="product-card">
              <router-link
                class="media"
                :to="{ name: 'ProductDetail', params: { id: product.id } }"
                :aria-label="`Ver ${product.name}`"
              >
                <img :src="product.image" :alt="product.name" class="media-img" loading="lazy" />
                <span class="media-tag">{{ product.category }}</span>
              </router-link>

              <div class="info">
                <div class="info-row">
                  <h2 class="name">
                    <router-link :to="{ name: 'ProductDetail', params: { id: product.id } }">{{ product.name }}</router-link>
                  </h2>
                  <span class="price">{{ formatPrice(product.price) }}</span>
                </div>

                <!-- Tallas visibles de un vistazo: un toque para elegir -->
                <p v-if="isOneSize(product)" class="one-size">Talla única</p>
                <div
                  v-else
                  class="sizes"
                  :class="{ 'needs-size': sizeHint[product.id] }"
                  role="radiogroup"
                  :aria-label="`Talla de ${product.name}`"
                >
                  <button
                    v-for="size in product.sizes"
                    :key="size"
                    type="button"
                    role="radio"
                    class="size-chip"
                    :class="{ selected: sizeOf(product) === size }"
                    :aria-checked="sizeOf(product) === size"
                    @click="chooseSize(product, size)"
                  >
                    {{ size }}
                  </button>
                </div>
                <p class="size-hint" :class="{ visible: sizeHint[product.id] }" aria-live="polite">
                  {{ sizeHint[product.id] ? 'Elige una talla para continuar' : '' }}
                </p>

                <div class="actions">
                  <div class="stepper" role="group" :aria-label="`Cantidad de ${product.name}`">
                    <button
                      type="button"
                      aria-label="Quitar una unidad"
                      :disabled="qtyOf(product) <= 1"
                      @click="adjustQuantity(product.id, -1)"
                    >
                      <ion-icon :icon="removeOutline" aria-hidden="true" />
                    </button>
                    <span class="stepper-value" aria-live="polite">{{ qtyOf(product) }}</span>
                    <button
                      type="button"
                      aria-label="Añadir una unidad"
                      @click="adjustQuantity(product.id, 1)"
                    >
                      <ion-icon :icon="addOutline" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    v-if="inCart(product)"
                    type="button"
                    class="cart-btn in-cart"
                    @click="router.push({ name: 'CartPage' })"
                  >
                    <ion-icon :icon="checkmark" aria-hidden="true" />
                    <span>En el carrito</span>
                  </button>
                  <button
                    v-else
                    type="button"
                    class="cart-btn"
                    @click="addToCart(product)"
                  >
                    <ion-icon :icon="bagAddOutline" aria-hidden="true" />
                    <span>Añadir al carrito</span>
                  </button>
                </div>
              </div>
            </article>
          </li>
        </ul>

        <p v-else class="empty">Pronto habrá novedades en esta categoría.</p>
      </main>

      <FooterCustom class="global-footer" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { ref, computed, watch } from 'vue';
import { IonPage, IonContent, IonIcon, toastController } from '@ionic/vue';
import { bagAddOutline, checkmark, addOutline, removeOutline } from 'ionicons/icons';
import { useCartStore } from '@/stores/cart';
import { useRoute, useRouter } from 'vue-router';
import { products } from '@/data/products';
import type { CartItem, Product } from '@/types';
import FooterCustom from '@/layouts/partials/AppFooter.vue';

const router = useRouter();
const route = useRoute();
const cartStore = useCartStore();

const categories = ['Todos', 'Jersey', 'Pantalones', 'Vestidos', 'Camisas', 'Accesorios', 'Zapatos', 'Sombreros'];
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

// La categoría elegida queda en la URL para poder compartirla o volver atrás
const selectCategory = (category: string) => {
  selectedCategory.value = category;
  router.replace({ path: '/catalog', query: category === 'Todos' ? {} : { category } });
};

const filteredProducts = computed(() =>
  selectedCategory.value === 'Todos'
    ? products
    : products.filter(p => p.category === selectedCategory.value)
);

const selectedSizes = ref<Record<number, string>>({});
const quantities = ref<Record<number, number>>({});
const sizeHint = ref<Record<number, boolean>>({});

const isOneSize = (product: Product) => product.sizes.length === 1;
// Las prendas de talla única no obligan a elegir nada
const sizeOf = (product: Product) =>
  isOneSize(product) ? product.sizes[0] : selectedSizes.value[product.id];
const qtyOf = (product: Product) => quantities.value[product.id] || 1;
const inCart = (product: Product) => {
  const size = sizeOf(product);
  return !!size && cartStore.isItemInCart(product.id, size);
};

const chooseSize = (product: Product, size: string) => {
  selectedSizes.value[product.id] = size;
  sizeHint.value[product.id] = false;
};

const adjustQuantity = (productId: number, delta: number) => {
  quantities.value[productId] = Math.max(1, (quantities.value[productId] || 1) + delta);
};

const priceFormat = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const formatPrice = (price: number) => priceFormat.format(price);

const addToCart = async (product: Product) => {
  const size = sizeOf(product);
  if (!size) {
    // En lugar de una alerta, se señala la propia tarjeta
    sizeHint.value[product.id] = true;
    return;
  }

  const quantity = qtyOf(product);
  const cartItem: CartItem = { ...product, quantity, selectedSize: size };
  cartStore.addItem(cartItem);

  const toast = await toastController.create({
    message: `${product.name} · Talla ${size} · ×${quantity} añadido al carrito`,
    duration: 3000,
    position: 'bottom',
    cssClass: 'catalog-toast',
    buttons: [{ text: 'Ver carrito', handler: () => { router.push({ name: 'CartPage' }); } }]
  });
  await toast.present();
};
</script>

<style scoped>
/* Misma paleta violeta oscuro que el inicio y la presentación */
.catalog {
  --k-night: #12061f;
  --k-plum: #2a0d45;
  --k-violet: #4b1a7a;
  --k-orchid: #c75aef;

  --k-surface: #faf8ff;
  --k-card: #ffffff;
  --k-text: #1f1430;
  --k-muted: #6b6280;
  --k-accent: #5a24d1;
  --k-border: rgba(75, 26, 122, 0.12);
  --k-chip: #f1ecfb;

  --background: var(--k-surface);
  color: var(--k-text);
}

:root.ion-palette-dark .catalog {
  --k-surface: #140a20;
  --k-card: #1f1130;
  --k-text: #f3eefc;
  --k-muted: #b7abcb;
  --k-accent: #c7a8ff;
  --k-border: rgba(199, 168, 255, 0.14);
  --k-chip: #2a1a3f;
}

/* ---------- Barra de título y filtros ---------- */
.catalog-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--k-surface) 88%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--k-border);
}

.bar-inner {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0.85rem 2rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.bar-heading {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-shrink: 0;
}

.bar-title {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: 1.6rem;
  margin: 0;
  color: var(--k-text);
}

.bar-count {
  font-size: 0.85rem;
  color: var(--k-muted);
  white-space: nowrap;
}

.filters {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 2px;
}

.filters::-webkit-scrollbar {
  display: none;
}

.filter-chip {
  flex-shrink: 0;
  border: 1px solid var(--k-border);
  background: transparent;
  color: var(--k-text);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.filter-chip:hover {
  border-color: var(--k-accent);
  color: var(--k-accent);
}

.filter-chip.active {
  background: var(--k-violet);
  border-color: var(--k-violet);
  color: #fff;
}

:root.ion-palette-dark .filter-chip.active {
  background: var(--k-accent);
  border-color: var(--k-accent);
  color: var(--k-night);
}

/* ---------- Rejilla ---------- */
.catalog-body {
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.75rem 2rem 4rem;
}

.product-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem 1.5rem;
}

.product-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--k-card);
  border: 1px solid var(--k-border);
  border-radius: 18px;
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 18px 40px -18px rgba(75, 26, 122, 0.45);
}

.media {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--k-chip);
}

.media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.product-card:hover .media-img {
  transform: scale(1.04);
}

.media-tag {
  position: absolute;
  left: 12px;
  bottom: 12px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fff;
  background: rgba(18, 6, 31, 0.55);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1rem 1.1rem;
  flex: 1;
}

.info-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
}

.name {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.3;
}

.name a {
  color: var(--k-text);
  text-decoration: none;
}

.name a:hover {
  color: var(--k-accent);
}

.price {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--k-accent);
  white-space: nowrap;
}

/* ---------- Tallas ---------- */
.sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  border-radius: 10px;
}

.sizes.needs-size {
  animation: nudge 0.35s ease;
}

.sizes.needs-size .size-chip {
  border-color: var(--k-orchid);
}

.size-chip {
  min-width: 2.4rem;
  height: 2.1rem;
  padding: 0 0.55rem;
  border: 1px solid var(--k-border);
  border-radius: 8px;
  background: var(--k-chip);
  color: var(--k-text);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.size-chip:hover {
  border-color: var(--k-accent);
}

.size-chip.selected {
  background: var(--k-text);
  border-color: var(--k-text);
  color: var(--k-card);
}

.one-size {
  margin: 0;
  height: 2.1rem;
  display: flex;
  align-items: center;
  font-size: 0.85rem;
  color: var(--k-muted);
}

.size-hint {
  margin: -0.35rem 0 0;
  min-height: 1rem;
  font-size: 0.8rem;
  font-weight: 500;
  color: #b0369a;
  opacity: 0;
  transition: opacity 0.2s ease;
}

:root.ion-palette-dark .size-hint {
  color: #f0a5ff;
}

.size-hint.visible {
  opacity: 1;
}

@keyframes nudge {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

/* ---------- Cantidad y carrito ---------- */
.actions {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.stepper {
  display: inline-flex;
  align-items: center;
  height: 44px;
  border: 1px solid var(--k-border);
  border-radius: 12px;
  overflow: hidden;
}

.stepper button {
  width: 34px;
  height: 100%;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: var(--k-text);
  font-size: 1rem;
  cursor: pointer;
}

.stepper button:hover:not(:disabled) {
  background: var(--k-chip);
}

.stepper button:disabled {
  opacity: 0.35;
  cursor: default;
}

.stepper-value {
  min-width: 1.5rem;
  text-align: center;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.cart-btn {
  flex: 1 1 140px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #4b1a7a, #6b2bd9);
  color: #fff;
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 8px 20px -10px rgba(107, 43, 217, 0.8);
  transition: filter 0.2s ease, transform 0.1s ease;
}

.cart-btn ion-icon {
  font-size: 1.15rem;
}

.cart-btn:hover {
  filter: brightness(1.12);
}

.cart-btn:active {
  transform: scale(0.98);
}

.cart-btn.in-cart {
  background: transparent;
  color: var(--k-accent);
  border: 1.5px solid var(--k-accent);
  box-shadow: none;
}

:root.ion-palette-dark .cart-btn:not(.in-cart) {
  background: linear-gradient(135deg, #7a3de6, #a233bf);
}

.filter-chip:focus-visible,
.size-chip:focus-visible,
.stepper button:focus-visible,
.cart-btn:focus-visible,
.media:focus-visible,
.name a:focus-visible {
  outline: 2px solid var(--k-orchid);
  outline-offset: 2px;
}

.empty {
  text-align: center;
  color: var(--k-muted);
  padding: 4rem 1rem;
}

/* ---------- Móvil ---------- */
@media (max-width: 760px) {
  .bar-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 0.6rem;
    padding: 0.7rem 0 0.75rem;
  }

  .bar-heading {
    padding: 0 1rem;
  }

  .bar-title {
    font-size: 1.35rem;
  }

  .filters {
    margin-left: 0;
    padding: 2px 1rem;
  }

  .catalog-body {
    padding: 1rem 0.75rem 3rem;
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 0.65rem;
  }

  .product-card {
    border-radius: 14px;
  }

  .info {
    padding: 0.7rem 0.7rem 0.8rem;
    gap: 0.6rem;
  }

  .info-row {
    flex-direction: column;
    gap: 0.15rem;
  }

  .name,
  .price {
    font-size: 0.95rem;
  }

  /* Todas las tallas en una sola fila, a partes iguales */
  .sizes {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 0.25rem;
  }

  .size-chip {
    min-width: 0;
    height: 1.9rem;
    padding: 0;
    font-size: 0.72rem;
  }

  .stepper {
    width: 100%;
    justify-content: space-between;
    height: 38px;
  }

  .cart-btn {
    flex-basis: 100%;
    height: 42px;
    font-size: 0.85rem;
  }

  .media-tag {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .product-card,
  .media-img,
  .sizes.needs-size {
    transition: none;
    animation: none;
  }

  .product-card:hover,
  .product-card:hover .media-img {
    transform: none;
  }
}
</style>

<style>
/* El toast vive fuera del componente: estilo global acotado a su clase */
ion-toast.catalog-toast {
  --background: #2a0d45;
  --color: #fff;
  --button-color: #e4c8ff;
  --border-radius: 12px;
}
</style>
