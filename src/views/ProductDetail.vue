<template>
  <ion-page>
    <AppHeader />

    <ion-content class="detail">
      <PageShell>
        <div v-if="product" class="detail-inner">
          <!-- Migas: sustituyen a la barra "Detalles del Producto" -->
          <nav class="crumbs" aria-label="Ruta">
            <button type="button" class="crumb-back" @click="goBack">
              <ion-icon :icon="arrowBackOutline" aria-hidden="true" />
              <span>Ropa</span>
            </button>
            <span class="crumb-sep" aria-hidden="true">/</span>
            <router-link class="crumb-link" :to="{ path: '/catalog', query: { category: product.category } }">
              {{ product.category }}
            </router-link>
          </nav>

          <div class="layout">
            <figure class="gallery">
              <img :src="product.image" :alt="product.name" class="gallery-img" />
            </figure>

            <section class="buy" aria-labelledby="product-name">
              <div class="title-row">
                <div>
                  <p class="kicker">{{ product.category }}</p>
                  <h1 id="product-name" class="name">{{ product.name }}</h1>
                </div>
                <WishlistButton :product-id="product.id" :product-name="product.name" />
              </div>
              <p class="price">{{ formatPrice(product.price) }}</p>

              <!-- Talla: el paso principal, justo bajo el precio -->
              <div class="block">
                <div class="block-head">
                  <span id="size-label" class="block-title">Talla</span>
                  <span class="block-note" :class="{ warn: sizeHint }" aria-live="polite">
                    <template v-if="sizeHint">Elige una talla para continuar</template>
                    <template v-else-if="selectedSize">Seleccionada: {{ selectedSize }}</template>
                    <template v-else>Elige tu talla</template>
                  </span>
                </div>
                <div class="sizes" :class="{ 'needs-size': sizeHint }" role="radiogroup" aria-labelledby="size-label">
                  <button
                    v-for="size in product.sizes"
                    :key="size"
                    type="button"
                    role="radio"
                    class="size"
                    :class="{ selected: selectedSize === size }"
                    :aria-checked="selectedSize === size"
                    :tabindex="isTabStop(size) ? 0 : -1"
                    @click="chooseSize(size)"
                    @keydown="onSizeKey($event, size)"
                  >
                    {{ size }}
                  </button>
                </div>
              </div>

              <div class="block">
                <span id="qty-label" class="block-title">Cantidad</span>
                <div class="purchase">
                  <div class="stepper" role="group" aria-labelledby="qty-label">
                    <button
                      type="button"
                      aria-label="Quitar una unidad"
                      :disabled="quantity <= 1"
                      @click="adjustQuantity(-1)"
                    >
                      <ion-icon :icon="removeOutline" aria-hidden="true" />
                    </button>
                    <span class="stepper-value" aria-live="polite">{{ quantity }}</span>
                    <button type="button" aria-label="Añadir una unidad" @click="adjustQuantity(1)">
                      <ion-icon :icon="addOutline" aria-hidden="true" />
                    </button>
                  </div>

                  <button type="button" class="cart-btn" @click="addToCart">
                    <ion-icon :icon="bagAddOutline" aria-hidden="true" />
                    <span
                      >Añadir al carrito<span class="btn-total">
                        · {{ formatPrice(product.price * quantity) }}</span
                      ></span
                    >
                  </button>
                </div>
                <!-- Si ya está en el carrito se puede seguir añadiendo unidades -->
                <p v-if="inCart" class="in-cart-note">
                  <ion-icon :icon="checkmark" aria-hidden="true" />
                  Ya tienes la talla {{ selectedSize }} en el carrito.
                  <router-link :to="{ name: 'CartPage' }">Ver carrito</router-link>
                </p>
              </div>

              <ul class="trust-strip" aria-label="Ventajas de compra">
                <li>
                  <ion-icon :icon="carOutline" aria-hidden="true" />Envío gratis desde
                  {{ formatPrice(FREE_SHIPPING_THRESHOLD) }}
                </li>
                <li><ion-icon :icon="swapHorizontalOutline" aria-hidden="true" />Cambio de talla sin coste</li>
                <li><ion-icon :icon="shieldCheckmarkOutline" aria-hidden="true" />Entrega en 24-48 h</li>
              </ul>

              <div v-if="product.description" class="description">
                <h2 class="block-title">Descripción</h2>
                <p>{{ product.description }}</p>
              </div>
            </section>
          </div>

          <section v-if="relatedProducts.length" class="related" aria-labelledby="related-title">
            <h2 id="related-title" class="related-title">También te puede gustar</h2>
            <ul class="related-grid">
              <li v-for="item in relatedProducts" :key="item.id">
                <router-link
                  :to="{ name: 'ProductDetail', params: { id: item.id } }"
                  class="related-card"
                  :aria-label="`${item.name}, ${formatPrice(item.price)}`"
                >
                  <span class="related-media">
                    <img :src="item.image" alt="" loading="lazy" />
                  </span>
                  <span class="related-body">
                    <span class="related-cat">{{ item.category }}</span>
                    <span class="related-name">{{ item.name }}</span>
                    <span class="related-price">{{ formatPrice(item.price) }}</span>
                  </span>
                </router-link>
              </li>
            </ul>
          </section>
        </div>

        <div v-else class="not-found">
          <ion-icon :icon="alertCircle" class="not-found-icon" aria-hidden="true" />
          <h1>Producto no encontrado</h1>
          <button type="button" class="cart-btn" @click="goBack">Volver al catálogo</button>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { IonPage, IonContent, IonIcon, toastController } from '@ionic/vue';
import {
  arrowBackOutline,
  alertCircle,
  bagAddOutline,
  carOutline,
  checkmark,
  addOutline,
  removeOutline,
  shieldCheckmarkOutline,
  swapHorizontalOutline,
} from 'ionicons/icons';
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { products } from '@/data/products';
import type { Product, CartItem } from '@/types';
import WishlistButton from '@/components/WishlistButton.vue';
import { formatPrice } from '@/utils/format';
import { FREE_SHIPPING_THRESHOLD } from '@/utils/pricing';

const router = useRouter();
const route = useRoute();
const cartStore = useCartStore();

const product = ref<Product | null>(null);
const selectedSize = ref('');
const quantity = ref(1);
const sizeHint = ref(false);

// Se recarga al cambiar de producto (Ionic puede reutilizar la página)
watch(
  () => route.params.id,
  (id) => {
    if (route.name !== 'ProductDetail') return;
    product.value = products.find((p) => p.id === Number(id)) || null;
    quantity.value = 1;
    sizeHint.value = false;
    // Las prendas de talla única no obligan a elegir nada
    selectedSize.value = product.value?.sizes.length === 1 ? product.value.sizes[0] : '';
  },
  { immediate: true },
);

const inCart = computed(
  () => !!product.value && !!selectedSize.value && cartStore.isItemInCart(product.value.id, selectedSize.value),
);

// Misma categoría primero y luego el resto del catálogo para seguir descubriendo
const relatedProducts = computed(() => {
  if (!product.value) return [];
  const current = product.value;
  const sameCategory = products.filter((p) => p.id !== current.id && p.category === current.category);
  const others = products.filter((p) => p.id !== current.id && p.category !== current.category);
  return [...sameCategory, ...others].slice(0, 4);
});

const chooseSize = (size: string) => {
  selectedSize.value = size;
  sizeHint.value = false;
};

// Grupo de radio accesible: una sola parada de Tab y flechas para moverse
const isTabStop = (size: string) =>
  selectedSize.value ? selectedSize.value === size : product.value?.sizes[0] === size;

const onSizeKey = (event: KeyboardEvent, size: string) => {
  const sizes = product.value?.sizes ?? [];
  const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next: number | undefined;
  if (event.key in keys) next = (sizes.indexOf(size) + keys[event.key] + sizes.length) % sizes.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = sizes.length - 1;
  if (next === undefined) return;
  event.preventDefault();
  chooseSize(sizes[next]);
  const group = (event.currentTarget as HTMLElement).parentElement;
  (group?.children[next] as HTMLElement | undefined)?.focus();
};

const adjustQuantity = (delta: number) => {
  quantity.value = Math.max(1, quantity.value + delta);
};

const addToCart = async () => {
  if (!product.value) return;
  if (!selectedSize.value) {
    // Se señala el selector de tallas en lugar de abrir una alerta
    sizeHint.value = true;
    return;
  }

  const cartItem: CartItem = {
    ...product.value,
    quantity: quantity.value,
    selectedSize: selectedSize.value,
  };
  cartStore.addItem(cartItem);

  const toast = await toastController.create({
    message: `${product.value.name} · Talla ${selectedSize.value} · ×${quantity.value} añadido al carrito`,
    duration: 3000,
    position: 'bottom',
    cssClass: 'kinisi-toast',
    buttons: [
      {
        text: 'Ver carrito',
        handler: () => {
          router.push({ name: 'CartPage' });
        },
      },
    ],
  });
  await toast.present();
};

const goBack = () => {
  router.replace({ name: 'CatalogPage' });
};
</script>

<style scoped>
.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

/* Dentro de la fila del título ya no hay hueco de flex que compensar */
.title-row .kicker {
  margin: 0 0 0.4rem;
}

/* Misma paleta violeta oscuro que el catálogo y el inicio */
.detail {
  --k-night: #12061f;
  --k-violet: #4b1a7a;
  --k-orchid: #c75aef;

  --k-surface: #faf8ff;
  --k-card: #ffffff;
  --k-text: #1f1430;
  --k-muted: #6b6280;
  --k-accent: #5a24d1;
  --k-border: rgba(75, 26, 122, 0.14);
  --k-chip: #f1ecfb;

  --background: var(--k-surface);
  color: var(--k-text);
}

:root.ion-palette-dark .detail {
  --k-surface: #140a20;
  --k-card: #1f1130;
  --k-text: #f3eefc;
  --k-muted: #b7abcb;
  --k-accent: #c7a8ff;
  --k-border: rgba(199, 168, 255, 0.16);
  --k-chip: #2a1a3f;
}

.detail-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.25rem 2rem 4rem;
}

/* ---------- Migas ---------- */
.crumbs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  margin-bottom: 1.25rem;
}

.crumb-back {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 0;
  background: none;
  padding: 0.25rem 0;
  font: inherit;
  font-weight: 600;
  color: var(--k-text);
  cursor: pointer;
}

.crumb-back:hover,
.crumb-link:hover {
  color: var(--k-accent);
}

.crumb-sep {
  color: var(--k-muted);
}

.crumb-link {
  color: var(--k-muted);
  text-decoration: none;
}

/* ---------- Disposición ---------- */
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 3rem;
  align-items: start;
}

.gallery {
  margin: 0;
  border-radius: 20px;
  overflow: hidden;
  background: var(--k-chip);
  aspect-ratio: 4 / 5;
}

.gallery-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* La columna de compra acompaña al scroll en escritorio */
.buy {
  position: sticky;
  top: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.kicker {
  margin: 0 0 -1rem;
  text-transform: uppercase;
  letter-spacing: 0.22em;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--k-orchid);
}

.name {
  margin: 0;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(2rem, 4vw, 2.9rem);
  line-height: 1.1;
}

.price {
  margin: -0.75rem 0 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--k-accent);
}

.block {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.block-title {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--k-text);
}

.block-note {
  font-size: 0.88rem;
  color: var(--k-muted);
}

.block-note.warn {
  color: #b0369a;
  font-weight: 600;
}

:root.ion-palette-dark .block-note.warn {
  color: #f0a5ff;
}

/* ---------- Tallas ---------- */
.sizes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  gap: 0.6rem;
}

.sizes.needs-size {
  animation: nudge 0.35s ease;
}

.sizes.needs-size .size {
  border-color: var(--k-orchid);
}

.size {
  height: 52px;
  border: 1.5px solid var(--k-border);
  border-radius: 12px;
  background: var(--k-card);
  color: var(--k-text);
  font: inherit;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background 0.15s ease,
    color 0.15s ease;
}

.size:hover {
  border-color: var(--k-accent);
}

.size.selected {
  background: var(--k-text);
  border-color: var(--k-text);
  color: var(--k-card);
}

@keyframes nudge {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}

/* ---------- Cantidad y carrito ---------- */
.purchase {
  display: flex;
  gap: 0.75rem;
}

.stepper {
  display: inline-flex;
  align-items: center;
  height: 56px;
  border: 1.5px solid var(--k-border);
  border-radius: 14px;
  overflow: hidden;
  flex-shrink: 0;
}

.stepper button {
  width: 44px;
  height: 100%;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: var(--k-text);
  font-size: 1.1rem;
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
  min-width: 2rem;
  text-align: center;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.cart-btn {
  flex: 1;
  height: 56px;
  padding: 0 1.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(135deg, #4b1a7a, #6b2bd9);
  color: #fff;
  font: inherit;
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 12px 26px -12px rgba(107, 43, 217, 0.85);
  transition:
    filter 0.2s ease,
    transform 0.1s ease;
}

.cart-btn ion-icon {
  flex-shrink: 0;
  font-size: 1.25rem;
}

.cart-btn:hover {
  filter: brightness(1.12);
}

.cart-btn:active {
  transform: scale(0.98);
}

.in-cart-note {
  margin: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.88rem;
  color: var(--k-muted);
}

.in-cart-note ion-icon {
  color: var(--k-accent);
}

.in-cart-note a {
  color: var(--k-accent);
  font-weight: 600;
}

:root.ion-palette-dark .cart-btn {
  background: linear-gradient(135deg, #7a3de6, #a233bf);
}

.trust-strip {
  display: grid;
  gap: 0.45rem;
  margin: 0;
  padding: 0.9rem 1rem;
  border: 1px solid var(--k-border);
  border-radius: 14px;
  background: var(--k-card);
  color: var(--k-muted);
  font-size: 0.86rem;
  list-style: none;
}

.trust-strip li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.trust-strip ion-icon {
  flex-shrink: 0;
  color: var(--k-accent);
  font-size: 1.1rem;
}

.description {
  padding-top: 1.5rem;
  border-top: 1px solid var(--k-border);
}

/* ---------- Relacionados ---------- */
.related {
  margin-top: 4rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--k-border);
}

.related-title {
  margin: 0 0 1.25rem;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-size: clamp(1.4rem, 2.8vw, 1.85rem);
  font-weight: 500;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.related-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--k-border);
  border-radius: 16px;
  background: var(--k-card);
  color: var(--k-text);
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.related-card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--k-accent) 40%, transparent);
  box-shadow: 0 14px 32px -16px rgba(75, 26, 122, 0.35);
}

.related-media {
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--k-chip);
}

.related-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.related-card:hover .related-media img {
  transform: scale(1.04);
}

.related-body {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.85rem 0.95rem 1rem;
}

.related-cat {
  color: var(--k-muted);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.related-name {
  font-size: 0.95rem;
  font-weight: 600;
}

.related-price {
  color: var(--k-accent);
  font-size: 0.95rem;
  font-weight: 700;
}

@media (max-width: 860px) {
  .related-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
  }
}

.description p {
  margin: 0.6rem 0 0;
  line-height: 1.65;
  color: var(--k-muted);
}

.crumb-back:focus-visible,
.crumb-link:focus-visible,
.size:focus-visible,
.stepper button:focus-visible,
.cart-btn:focus-visible {
  outline: 2px solid var(--k-orchid);
  outline-offset: 2px;
}

/* ---------- No encontrado ---------- */
.not-found {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  text-align: center;
  padding: 2rem;
}

.not-found h1 {
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 500;
}

.not-found-icon {
  font-size: 2.5rem;
  color: var(--k-orchid);
}

.not-found .cart-btn {
  flex: none;
}

/* ---------- Móvil ---------- */
@media (max-width: 860px) {
  .detail-inner {
    padding: 0.75rem 1rem 3rem;
  }

  .crumbs {
    margin-bottom: 0.75rem;
  }

  .layout {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  /* Foto más baja para que la talla se vea sin hacer scroll */
  .gallery {
    border-radius: 16px;
    aspect-ratio: auto;
    height: 46vh;
    max-height: 420px;
  }

  .buy {
    position: static;
    gap: 1.25rem;
  }

  .sizes {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.45rem;
  }

  .size {
    height: 48px;
  }

  .stepper {
    height: 52px;
  }

  .stepper button {
    width: 38px;
  }

  .cart-btn {
    height: 52px;
    font-size: 0.95rem;
    padding: 0 0.75rem;
  }
}

/* Móviles bajos: la foto cede sitio para que las tallas sigan a la vista */
@media (max-width: 860px) and (max-height: 700px) {
  .gallery {
    height: 30vh;
  }

  .buy {
    gap: 1rem;
  }
}

/* En pantallas estrechas el botón muestra solo la acción */
@media (max-width: 480px) {
  .btn-total {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sizes.needs-size {
    animation: none;
  }
}
</style>
