<template>
  <ion-page>
    <AppHeader />

    <ion-content class="k-page">
      <PageShell>
        <div class="k-container">
          <CheckoutSteps :current="1" />

          <template v-if="cart.items.length">
            <h1 class="k-page-title">Tu carrito</h1>
            <p class="k-page-subtitle">{{ cart.totalItems }} {{ cart.totalItems === 1 ? 'artículo' : 'artículos' }}</p>

            <div class="layout">
              <ul class="lines" aria-label="Artículos del carrito">
                <li v-for="item in cart.items" :key="`${item.id}-${item.selectedSize}`" class="line k-card">
                  <router-link :to="`/product/${item.id}`" class="line-img">
                    <img :src="item.image" :alt="item.name" />
                  </router-link>

                  <div class="line-body">
                    <div class="line-top">
                      <div>
                        <router-link :to="`/product/${item.id}`" class="line-name">{{ item.name }}</router-link>
                        <p class="line-meta">{{ item.category }} · Talla {{ item.selectedSize }}</p>
                      </div>
                      <strong class="line-total">{{ formatPrice(item.price * item.quantity) }}</strong>
                    </div>

                    <div class="line-bottom">
                      <div class="stepper" role="group" :aria-label="`Cantidad de ${item.name}`">
                        <button
                          type="button"
                          :aria-label="item.quantity === 1 ? 'Eliminar del carrito' : 'Quitar una unidad'"
                          @click="cart.setQuantity(item.id, item.selectedSize, item.quantity - 1)"
                        >
                          <ion-icon :icon="item.quantity === 1 ? trashOutline : removeOutline" aria-hidden="true" />
                        </button>
                        <span aria-live="polite">{{ item.quantity }}</span>
                        <button
                          type="button"
                          aria-label="Añadir una unidad"
                          @click="cart.setQuantity(item.id, item.selectedSize, item.quantity + 1)"
                        >
                          <ion-icon :icon="addOutline" aria-hidden="true" />
                        </button>
                      </div>
                      <span v-if="item.quantity > 1" class="unit">{{ formatPrice(item.price) }} / ud.</span>

                      <div class="line-actions">
                        <button type="button" class="text-btn" @click="saveForLater(item)">
                          <ion-icon :icon="heartOutline" aria-hidden="true" />
                          Guardar en deseos
                        </button>
                        <button type="button" class="text-btn danger" @click="remove(item)">
                          <ion-icon :icon="trashOutline" aria-hidden="true" />
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>

              <aside class="summary k-card" aria-labelledby="summary-title">
                <h2 id="summary-title" class="k-section-title">Resumen</h2>

                <div class="free-ship" :class="{ reached: !missing }">
                  <p v-if="missing">
                    Te faltan <strong>{{ formatPrice(missing) }}</strong> para el envío gratis
                    <router-link to="/catalog" class="free-link">Ver más</router-link>
                  </p>
                  <p v-else><ion-icon :icon="checkmarkCircle" aria-hidden="true" /> Tienes envío gratis</p>
                  <div class="bar" aria-hidden="true"><span :style="{ width: `${progress}%` }"></span></div>
                </div>

                <div class="k-summary-row">
                  <span>Subtotal</span><span>{{ formatPrice(cart.totalPrice) }}</span>
                </div>
                <div class="k-summary-row">
                  <span>Envío</span>
                  <span :class="{ 'k-free': !cart.shipping }">{{
                    cart.shipping ? formatPrice(cart.shipping) : 'Gratis'
                  }}</span>
                </div>
                <div class="k-summary-row total">
                  <span>Total</span><span>{{ formatPrice(cart.grandTotal) }}</span>
                </div>
                <p class="tax-note">IVA incluido</p>

                <button type="button" class="k-btn k-btn-block" @click="goToCheckout">
                  <ion-icon :icon="lockClosedOutline" aria-hidden="true" />
                  {{ authStore.isAuthenticated ? 'Tramitar pedido' : 'Iniciar sesión y tramitar' }}
                </button>
                <router-link to="/catalog" class="continue">Seguir comprando</router-link>

                <ul class="perks">
                  <li><ion-icon :icon="carOutline" aria-hidden="true" />Entrega en 24-48 h</li>
                  <li><ion-icon :icon="swapHorizontalOutline" aria-hidden="true" />Cambio de talla gratis</li>
                  <li><ion-icon :icon="shieldCheckmarkOutline" aria-hidden="true" />Pago seguro</li>
                </ul>
              </aside>
            </div>

            <section v-if="missing && suggestedAddons.length" class="addons" aria-labelledby="addons-title">
              <h2 id="addons-title" class="addons-title">Completa tu pedido para envío gratis</h2>
              <ul class="addons-grid">
                <li v-for="item in suggestedAddons" :key="item.id" class="addon-card k-card">
                  <router-link :to="{ name: 'ProductDetail', params: { id: item.id } }" class="addon-link">
                    <img :src="item.image" :alt="item.name" loading="lazy" />
                    <span class="addon-info">
                      <strong>{{ item.name }}</strong>
                      <span>{{ formatPrice(item.price) }}</span>
                    </span>
                  </router-link>
                  <button
                    v-if="item.sizes.length === 1"
                    type="button"
                    class="addon-add"
                    :aria-label="`Añadir ${item.name} al carrito`"
                    @click="quickAdd(item)"
                  >
                    <ion-icon :icon="addOutline" aria-hidden="true" /> Añadir
                  </button>
                  <router-link v-else :to="{ name: 'ProductDetail', params: { id: item.id } }" class="addon-add">
                    Ver talla
                  </router-link>
                </li>
              </ul>
            </section>
          </template>

          <div v-else class="k-empty k-card">
            <ion-icon :icon="bagHandleOutline" aria-hidden="true" />
            <h2>Tu carrito está vacío</h2>
            <p>Las prendas que añadas aparecerán aquí.</p>
            <router-link to="/catalog" class="k-btn">Ver la colección</router-link>
            <p v-if="wishlist.count" class="wish-hint">
              Tienes {{ wishlist.count }} {{ wishlist.count === 1 ? 'prenda' : 'prendas' }} en tu
              <router-link to="/wishlist">lista de deseos</router-link>.
            </p>
          </div>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { IonContent, IonIcon, IonPage, toastController } from '@ionic/vue';
import {
  addOutline,
  bagHandleOutline,
  carOutline,
  checkmarkCircle,
  heartOutline,
  lockClosedOutline,
  removeOutline,
  shieldCheckmarkOutline,
  swapHorizontalOutline,
  trashOutline,
} from 'ionicons/icons';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import CheckoutSteps from '@/components/CheckoutSteps.vue';
import { useCartStore } from '@/stores/cart';
import { useWishlistStore } from '@/stores/wishlist';
import { useAuthStore } from '@/stores/auth';
import { products } from '@/data/products';
import type { CartItem, Product } from '@/types';
import { formatPrice } from '@/utils/format';
import { FREE_SHIPPING_THRESHOLD, remainingForFreeShipping } from '@/utils/pricing';

const router = useRouter();
const cart = useCartStore();
const wishlist = useWishlistStore();
const authStore = useAuthStore();

const missing = computed(() => remainingForFreeShipping(cart.totalPrice));
const progress = computed(() => Math.min(100, (cart.totalPrice / FREE_SHIPPING_THRESHOLD) * 100));

// Sugiere complementos asequibles que no estén ya en el carrito para llegar al envío gratis
const suggestedAddons = computed(() => {
  const inCartIds = new Set(cart.items.map((i) => i.id));
  return products
    .filter((p) => !inCartIds.has(p.id))
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);
});

const quickAdd = async (product: Product) => {
  cart.addItem({ ...product, quantity: 1, selectedSize: product.sizes[0] });
  const toast = await toastController.create({
    message: `${product.name} añadido al carrito`,
    duration: 2500,
    cssClass: 'kinisi-toast',
  });
  await toast.present();
};

// Eliminar se puede deshacer desde el aviso, para no perder nada por error
const remove = async (item: CartItem) => {
  cart.removeItem(item.id, item.selectedSize);
  const toast = await toastController.create({
    message: `${item.name} eliminado del carrito`,
    duration: 4000,
    cssClass: 'kinisi-toast',
    buttons: [{ text: 'Deshacer', handler: () => cart.addItem(item) }],
  });
  await toast.present();
};

const saveForLater = async (item: CartItem) => {
  wishlist.add(item.id);
  cart.removeItem(item.id, item.selectedSize);
  const toast = await toastController.create({
    message: `${item.name} guardado en tu lista de deseos`,
    duration: 2500,
    cssClass: 'kinisi-toast',
  });
  await toast.present();
};

// Sin sesión se pide entrar y después se continúa directamente al checkout
const goToCheckout = () => {
  if (authStore.isAuthenticated) router.push('/checkout');
  else router.push({ path: '/login', query: { redirect: '/checkout' } });
};
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 1.5rem;
  align-items: start;
}

.lines {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.line {
  display: flex;
  gap: 1rem;
  padding: 1rem;
}

.line-img img {
  display: block;
  width: 110px;
  height: 138px;
  border-radius: 12px;
  object-fit: cover;
}

.line-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.line-top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.line-name {
  color: var(--k-text);
  font-size: 1.05rem;
  font-weight: 700;
  text-decoration: none;
}

.line-name:hover {
  color: var(--k-accent);
}

.line-meta {
  margin: 0.25rem 0 0;
  color: var(--k-muted);
  font-size: 0.88rem;
}

.line-total {
  font-size: 1.05rem;
  white-space: nowrap;
}

.line-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-top: 0.75rem;
}

.stepper {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 3px;
  border: 1px solid var(--k-border);
  border-radius: 999px;
}

.stepper button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: var(--k-accent-soft);
  color: var(--k-accent);
  cursor: pointer;
}

.stepper span {
  min-width: 1.5ch;
  font-weight: 700;
  text-align: center;
}

.unit {
  color: var(--k-muted);
  font-size: 0.85rem;
}

.line-actions {
  display: flex;
  gap: 0.75rem;
  margin-left: auto;
}

.text-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0;
  border: 0;
  background: none;
  color: var(--k-muted);
  font: inherit;
  font-size: 0.85rem;
  cursor: pointer;
}

.text-btn:hover {
  color: var(--k-accent);
}

.text-btn.danger:hover {
  color: var(--ion-color-danger);
}

/* Resumen */
.summary {
  position: sticky;
  top: 1rem;
  padding: 1.35rem;
}

.free-ship {
  margin-bottom: 1rem;
  padding: 0.75rem 0.9rem;
  border-radius: 12px;
  background: var(--k-accent-soft);
  font-size: 0.88rem;
}

.free-ship p {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin: 0 0 0.5rem;
}

.free-link {
  margin-left: auto;
  color: var(--k-accent);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
}

.free-link:hover {
  text-decoration: underline;
}

/* Complementos para envío gratis */
.addons {
  margin-top: 2.5rem;
}

.addons-title {
  margin: 0 0 1rem;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-size: 1.35rem;
  font-weight: 500;
}

.addons-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.addon-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
}

.addon-link {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  color: var(--k-text);
  text-decoration: none;
}

.addon-link img {
  width: 56px;
  height: 70px;
  flex-shrink: 0;
  border-radius: 10px;
  object-fit: cover;
}

.addon-info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  font-size: 0.9rem;
}

.addon-info strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.addon-info span {
  color: var(--k-accent);
  font-weight: 700;
}

.addon-add {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
  height: 36px;
  padding: 0 0.85rem;
  border: 1px solid var(--k-border);
  border-radius: 999px;
  background: var(--k-accent-soft);
  color: var(--k-accent);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.addon-add:hover {
  border-color: var(--k-accent);
}

@media (max-width: 900px) {
  .addons-grid {
    grid-template-columns: 1fr;
  }
}

.free-ship.reached {
  background: var(--k-success-soft);
  color: var(--k-success);
  font-weight: 600;
}

.bar {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--k-border);
}

.bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #c75aef, var(--k-accent));
  transition: width 0.3s ease;
}

.reached .bar span {
  background: var(--k-success);
}

.tax-note {
  margin: 0.25rem 0 1.1rem;
  color: var(--k-muted);
  font-size: 0.78rem;
  text-align: right;
}

.continue {
  display: block;
  margin-top: 0.85rem;
  color: var(--k-accent);
  font-weight: 600;
  text-align: center;
  text-decoration: none;
}

.perks {
  display: grid;
  gap: 0.5rem;
  margin: 1.25rem 0 0;
  padding: 1rem 0 0;
  border-top: 1px solid var(--k-border);
  color: var(--k-muted);
  font-size: 0.85rem;
  list-style: none;
}

.perks li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.perks ion-icon {
  color: var(--k-accent);
  font-size: 1.1rem;
}

.wish-hint {
  margin-top: 1.25rem !important;
}

.wish-hint a {
  color: var(--k-accent);
  font-weight: 600;
}

@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .summary {
    position: static;
  }
}

@media (max-width: 520px) {
  .line-img img {
    width: 84px;
    height: 105px;
  }

  .line-top {
    flex-direction: column;
    gap: 0.35rem;
  }

  .line-actions {
    width: 100%;
    margin-left: 0;
  }
}
</style>
