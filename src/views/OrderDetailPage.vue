<template>
  <ion-page>
    <AppHeader />

    <ion-content class="k-page">
      <PageShell>
        <div class="k-container">
          <div v-if="!order" class="k-empty k-card">
            <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
            <h2>Pedido no encontrado</h2>
            <p>Este pedido no existe o pertenece a otra cuenta.</p>
            <router-link to="/profile#pedidos" class="k-btn">Ver mis pedidos</router-link>
          </div>

          <template v-else>
            <CheckoutSteps v-if="isNew" :current="3" />

            <!-- Confirmación tras comprar -->
            <section v-if="isNew" class="success k-card" role="status">
              <span class="success-icon"><ion-icon :icon="checkmark" aria-hidden="true" /></span>
              <div>
                <h1>¡Gracias por tu compra{{ firstName ? `, ${firstName}` : '' }}!</h1>
                <p>
                  Hemos recibido tu pedido <strong>{{ order.id }}</strong>.
                  <template v-if="order.receipt?.status === 'sent'">
                    Te hemos enviado el comprobante a {{ order.receipt.to }}.
                  </template>
                  <template v-else-if="order.receipt?.status === 'sending'">
                    Estamos enviando el comprobante a {{ order.receipt.to }}.
                  </template>
                  <template v-else-if="order.receipt?.status === 'failed'">
                    No pudimos enviar el comprobante; puedes reenviarlo más abajo.
                  </template>
                  <template v-else-if="order.receipt">Tu comprobante está disponible más abajo.</template>
                </p>
              </div>
            </section>

            <nav v-else class="crumbs" aria-label="Ruta">
              <router-link to="/profile#pedidos">
                <ion-icon :icon="arrowBack" aria-hidden="true" />
                Mis pedidos
              </router-link>
            </nav>

            <header class="order-head">
              <div>
                <p class="kicker">Pedido</p>
                <h2 class="order-id">{{ order.id }}</h2>
                <p class="order-date">Realizado el {{ formatDate(order.date) }}</p>
              </div>
              <span class="status"><ion-icon :icon="checkmarkCircle" aria-hidden="true" />Confirmado</span>
            </header>

            <!-- Seguimiento -->
            <ol class="timeline k-card" aria-label="Estado del pedido">
              <li class="done">
                <span class="tl-dot"></span><strong>Confirmado</strong><span>{{ formatShort(order.date) }}</span>
              </li>
              <li><span class="tl-dot"></span><strong>Preparando</strong><span>En curso</span></li>
              <li><span class="tl-dot"></span><strong>Enviado</strong><span>Pendiente</span></li>
              <li>
                <span class="tl-dot"></span><strong>Entregado</strong><span>Est. {{ eta }}</span>
              </li>
            </ol>

            <div class="layout">
              <section class="k-card panel" aria-labelledby="items-title">
                <h3 id="items-title" class="k-section-title">
                  Artículos <span class="count">({{ itemCount }})</span>
                </h3>
                <ul class="items">
                  <li v-for="item in order.items" :key="`${item.id}-${item.selectedSize}`">
                    <router-link :to="`/product/${item.id}`" class="item-img">
                      <img :src="item.image" :alt="item.name" />
                    </router-link>
                    <div class="item-text">
                      <router-link :to="`/product/${item.id}`" class="item-name">{{ item.name }}</router-link>
                      <span>Talla {{ item.selectedSize }} · {{ item.quantity }} × {{ formatPrice(item.price) }}</span>
                    </div>
                    <strong class="item-total">{{ formatPrice(item.price * item.quantity) }}</strong>
                  </li>
                </ul>
              </section>

              <aside class="side">
                <section class="k-card panel" aria-labelledby="totals-title">
                  <h3 id="totals-title" class="k-section-title">Resumen</h3>
                  <div class="k-summary-row">
                    <span>Subtotal</span><span>{{ formatPrice(subtotal) }}</span>
                  </div>
                  <div class="k-summary-row">
                    <span>Envío</span>
                    <span :class="{ 'k-free': !shipping }">{{ shipping ? formatPrice(shipping) : 'Gratis' }}</span>
                  </div>
                  <div class="k-summary-row total">
                    <span>Total</span><span>{{ formatPrice(order.total) }}</span>
                  </div>
                </section>

                <section class="k-card panel info" aria-labelledby="ship-title">
                  <h3 id="ship-title" class="k-section-title">Entrega</h3>
                  <p class="info-row">
                    <ion-icon :icon="locationOutline" aria-hidden="true" />
                    <span>
                      <strong v-if="order.contactName">{{ order.contactName }}</strong>
                      <span class="pre">{{ order.shippingAddress }}</span>
                      <span v-if="order.phone">{{ order.phone }}</span>
                    </span>
                  </p>
                  <p class="info-row">
                    <ion-icon :icon="cardOutline" aria-hidden="true" />
                    <span>{{ order.paymentMethod }}</span>
                  </p>
                </section>

                <ReceiptPanel :order="order" :fallback-email="authStore.currentUser?.email" />
              </aside>
            </div>

            <div class="actions">
              <router-link to="/catalog" class="k-btn">Seguir comprando</router-link>
              <router-link to="/profile#pedidos" class="k-btn-ghost">Ver todos mis pedidos</router-link>
            </div>
          </template>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { IonContent, IonIcon, IonPage } from '@ionic/vue';
import {
  alertCircleOutline,
  arrowBack,
  cardOutline,
  checkmark,
  checkmarkCircle,
  locationOutline,
} from 'ionicons/icons';
import { addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import CheckoutSteps from '@/components/CheckoutSteps.vue';
import ReceiptPanel from '@/components/ReceiptPanel.vue';
import { useAuthStore } from '@/stores/auth';
import { useOrdersStore } from '@/stores/orders';
import { formatPrice } from '@/utils/format';

const route = useRoute();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();

const orderId = ref(typeof route.params.id === 'string' ? route.params.id : '');
const isNew = ref(route.query.nuevo === '1');

watch(
  () => [route.name, route.params.id, route.query.nuevo],
  () => {
    if (route.name !== 'OrderDetail') return;
    if (typeof route.params.id === 'string') orderId.value = route.params.id;
    isNew.value = route.query.nuevo === '1';
  },
  { immediate: true },
);

// Solo se muestran pedidos de la cuenta con sesión
const order = computed(() => ordersStore.ordersFor(authStore.currentUser?.uid).find((o) => o.id === orderId.value));
const firstName = computed(() => (order.value?.contactName || authStore.currentUser?.displayName || '').split(' ')[0]);

const itemCount = computed(() => order.value?.items.reduce((n, item) => n + item.quantity, 0) ?? 0);
// Pedidos antiguos no guardaban subtotal ni envío
const subtotal = computed(() => order.value?.subtotal ?? order.value?.total ?? 0);
const shipping = computed(() => order.value?.shipping ?? 0);

const formatDate = (iso: string) => format(new Date(iso), "d 'de' MMMM yyyy, HH:mm", { locale: es });
const formatShort = (iso: string) => format(new Date(iso), 'd MMM', { locale: es });
const eta = computed(() =>
  order.value ? format(addDays(new Date(order.value.date), 2), 'd MMM', { locale: es }) : '',
);
</script>

<style scoped>
.success {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  border-color: transparent;
  background: var(--k-success-soft);
}

.success-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--k-success);
  color: #fff;
  font-size: 1.8rem;
}

.success h1 {
  margin: 0 0 0.35rem;
  font-size: 1.4rem;
}

.success p {
  margin: 0;
  color: var(--k-muted);
}

.crumbs a {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 1rem;
  color: var(--k-accent);
  font-weight: 600;
  text-decoration: none;
}

.order-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.kicker {
  margin: 0;
  color: var(--k-muted);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.order-id {
  margin: 0.15rem 0;
  font-size: 1.6rem;
  font-weight: 700;
}

.order-date {
  margin: 0;
  color: var(--k-muted);
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  background: var(--k-success-soft);
  color: var(--k-success);
  font-weight: 700;
}

/* Seguimiento */
.timeline {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0 0 1.25rem;
  padding: 1.25rem 1rem;
  list-style: none;
}

.timeline li {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.85rem;
  text-align: center;
}

.timeline li::before {
  content: '';
  position: absolute;
  top: 8px;
  right: 50%;
  left: -50%;
  height: 2px;
  background: var(--k-border);
}

.timeline li:first-child::before {
  display: none;
}

.tl-dot {
  position: relative;
  z-index: 1;
  width: 18px;
  height: 18px;
  margin-bottom: 0.35rem;
  border: 3px solid var(--k-border);
  border-radius: 50%;
  background: var(--k-card);
}

.timeline .done .tl-dot {
  border-color: var(--k-success);
  background: var(--k-success);
}

.timeline span:not(.tl-dot) {
  color: var(--k-muted);
  font-size: 0.78rem;
}

/* Contenido */
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 1.25rem;
  align-items: start;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.panel {
  padding: 1.35rem;
}

.count {
  color: var(--k-muted);
  font-weight: 500;
}

.items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.items li {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 0;
  border-top: 1px solid var(--k-border);
}

.items li:first-child {
  padding-top: 0;
  border-top: 0;
}

.item-img img {
  display: block;
  width: 72px;
  height: 90px;
  border-radius: 12px;
  object-fit: cover;
}

.item-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.item-name {
  color: var(--k-text);
  font-weight: 700;
  text-decoration: none;
}

.item-name:hover {
  color: var(--k-accent);
}

.item-text span {
  color: var(--k-muted);
  font-size: 0.88rem;
}

.item-total {
  white-space: nowrap;
}

.info-row {
  display: flex;
  gap: 0.75rem;
  margin: 0;
  font-size: 0.92rem;
}

.info-row + .info-row {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--k-border);
}

.info-row ion-icon {
  flex-shrink: 0;
  color: var(--k-accent);
  font-size: 1.25rem;
}

.info-row > span {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.pre {
  white-space: pre-line;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .success {
    flex-direction: column;
    text-align: center;
  }

  .timeline strong {
    font-size: 0.75rem;
  }
}
</style>
