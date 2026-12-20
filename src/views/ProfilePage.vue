<template>
  <ion-page>
    <AppHeader />

    <ion-content class="k-page">
      <PageShell>
        <!-- Cabecera del perfil -->
        <section class="hero">
          <div class="hero-inner">
            <div class="avatar-ring">
              <UserAvatar :name="user?.displayName" :email="user?.email" :photo-url="user?.photoURL" :size="104" />
            </div>
            <div class="hero-text">
              <p class="hero-kicker">Mi cuenta</p>
              <h1 class="hero-name">{{ displayName }}</h1>
              <p class="hero-meta">
                <span>{{ user?.email }}</span>
                <span v-if="joinDate" class="sep" aria-hidden="true">·</span>
                <span v-if="joinDate">Miembro desde {{ joinDate }}</span>
              </p>
            </div>
            <router-link to="/edit-profile" class="hero-edit">
              <ion-icon :icon="createOutline" aria-hidden="true" />
              Editar perfil
            </router-link>
          </div>
        </section>

        <div class="k-container profile-body">
          <!-- Resumen rápido -->
          <div class="stats">
            <a href="#pedidos" class="stat k-card" @click.prevent="scrollToOrders">
              <ion-icon :icon="bagCheckOutline" aria-hidden="true" />
              <strong>{{ userOrders.length }}</strong>
              <span>{{ userOrders.length === 1 ? 'Pedido' : 'Pedidos' }}</span>
            </a>
            <router-link to="/wishlist" class="stat k-card">
              <ion-icon :icon="heartOutline" aria-hidden="true" />
              <strong>{{ wishlist.count }}</strong>
              <span>En deseos</span>
            </router-link>
            <router-link to="/cart" class="stat k-card">
              <ion-icon :icon="bagHandleOutline" aria-hidden="true" />
              <strong>{{ cart.totalItems }}</strong>
              <span>En el carrito</span>
            </router-link>
          </div>

          <div class="grid">
            <!-- Pedidos -->
            <section id="pedidos" class="k-card panel orders" aria-labelledby="orders-title">
              <header class="panel-head">
                <h2 id="orders-title" class="k-section-title">Mis pedidos</h2>
              </header>

              <ul v-if="userOrders.length" class="order-list">
                <li v-for="order in userOrders" :key="order.id">
                  <router-link :to="`/orders/${order.id}`" class="order-row">
                    <div class="order-thumbs" aria-hidden="true">
                      <img
                        v-for="item in order.items.slice(0, 3)"
                        :key="`${item.id}-${item.selectedSize}`"
                        :src="item.image"
                        alt=""
                      />
                    </div>
                    <div class="order-info">
                      <strong>Pedido {{ order.id }}</strong>
                      <span
                        >{{ formatDate(order.date) }} · {{ itemCount(order) }}
                        {{ itemCount(order) === 1 ? 'artículo' : 'artículos' }}</span
                      >
                    </div>
                    <div class="order-side">
                      <span class="status">Confirmado</span>
                      <strong>{{ formatPrice(order.total) }}</strong>
                    </div>
                    <ion-icon :icon="chevronForward" class="chev" aria-hidden="true" />
                  </router-link>
                </li>
              </ul>

              <div v-else class="orders-empty">
                <ion-icon :icon="bagCheckOutline" aria-hidden="true" />
                <p>Aún no has hecho ningún pedido.</p>
                <router-link to="/catalog" class="k-btn">Descubrir la colección</router-link>
              </div>
            </section>

            <aside class="side">
              <!-- Datos de la cuenta -->
              <section class="k-card panel" aria-labelledby="details-title">
                <header class="panel-head">
                  <h2 id="details-title" class="k-section-title">Datos de la cuenta</h2>
                  <router-link to="/edit-profile" class="panel-link">Editar</router-link>
                </header>
                <dl class="details">
                  <div>
                    <dt><ion-icon :icon="mailOutline" aria-hidden="true" />Correo</dt>
                    <dd class="email-dd" :title="user?.email || undefined">{{ user?.email || '—' }}</dd>
                  </div>
                  <div>
                    <dt><ion-icon :icon="callOutline" aria-hidden="true" />Teléfono</dt>
                    <dd :class="{ missing: !user?.phoneNumber }">{{ user?.phoneNumber || 'Añade tu teléfono' }}</dd>
                  </div>
                  <div>
                    <dt><ion-icon :icon="locationOutline" aria-hidden="true" />Dirección de envío</dt>
                    <dd :class="{ missing: !user?.address }">
                      {{ user?.address || 'Añade una dirección para comprar más rápido' }}
                    </dd>
                  </div>
                </dl>
              </section>

              <!-- Seguridad y sesión -->
              <section class="k-card panel" aria-labelledby="security-title">
                <h2 id="security-title" class="k-section-title">Seguridad</h2>
                <router-link to="/update-password" class="action-row">
                  <ion-icon :icon="lockClosedOutline" aria-hidden="true" />
                  <span>Cambiar contraseña</span>
                  <ion-icon :icon="chevronForward" class="chev" aria-hidden="true" />
                </router-link>
                <button type="button" class="action-row danger" @click="handleLogout">
                  <ion-icon :icon="logOutOutline" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </section>
            </aside>
          </div>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonContent, IonIcon, IonPage, onIonViewDidEnter } from '@ionic/vue';
import {
  bagCheckOutline,
  bagHandleOutline,
  callOutline,
  chevronForward,
  createOutline,
  heartOutline,
  locationOutline,
  lockClosedOutline,
  logOutOutline,
  mailOutline,
} from 'ionicons/icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import UserAvatar from '@/components/UserAvatar.vue';
import { useAuthStore } from '@/stores/auth';
import { useOrdersStore, type Order } from '@/stores/orders';
import { useCartStore } from '@/stores/cart';
import { useWishlistStore } from '@/stores/wishlist';
import { formatPrice } from '@/utils/format';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();
const cart = useCartStore();
const wishlist = useWishlistStore();

const user = computed(() => authStore.currentUser);
const displayName = computed(() => user.value?.displayName || user.value?.email?.split('@')[0] || 'Mi cuenta');
const joinDate = computed(() =>
  user.value?.metadata?.creationTime
    ? format(new Date(user.value.metadata.creationTime), 'MMMM yyyy', { locale: es })
    : '',
);
const userOrders = computed(() => ordersStore.ordersFor(user.value?.uid));

const itemCount = (order: Order) => order.items.reduce((n, item) => n + item.quantity, 0);
const formatDate = (iso: string) => format(new Date(iso), "d 'de' MMMM yyyy", { locale: es });

const scrollToOrders = () => {
  document.getElementById('pedidos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// Desde el menú de la cuenta se llega con #pedidos
onIonViewDidEnter(() => {
  if (route.hash === '#pedidos') scrollToOrders();
});

const handleLogout = async () => {
  try {
    await authStore.logout();
    router.push('/home');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
};
</script>

<style scoped>
/* ---------- Cabecera ---------- */
.hero {
  background-color: #2a0d45;
  background-image: var(--k-hero);
  color: #fff;
}

.hero-inner {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  max-width: 1080px;
  margin: 0 auto;
  padding: 2.25rem 1rem 4.5rem;
}

.avatar-ring {
  padding: 4px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffd1f5, #c75aef);
  box-shadow: 0 12px 30px rgba(10, 2, 20, 0.35);
}

.avatar-ring :deep(.user-avatar) {
  border: 3px solid #2a0d45;
}

.hero-text {
  flex: 1;
  min-width: 0;
}

.hero-kicker {
  margin: 0 0 0.25rem;
  color: #e4c8ff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.hero-name {
  margin: 0;
  font-size: clamp(1.6rem, 4vw, 2.3rem);
  font-weight: 700;
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0.5rem 0 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.92rem;
}

.hero-edit {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 1.1rem;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  color: #fff;
  font-weight: 600;
  text-decoration: none;
  backdrop-filter: blur(6px);
  transition: background 0.15s ease;
}

.hero-edit:hover {
  background: rgba(255, 255, 255, 0.12);
}

/* ---------- Cuerpo ---------- */
.profile-body {
  margin-top: -3rem;
  padding-top: 0;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.stat {
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  column-gap: 0.85rem;
  align-items: center;
  padding: 1rem 1.25rem;
  color: var(--k-text);
  text-decoration: none;
  transition: transform 0.15s ease;
}

.stat:hover {
  transform: translateY(-2px);
}

.stat ion-icon {
  grid-row: span 2;
  padding: 0.6rem;
  border-radius: 14px;
  background: var(--k-accent-soft);
  color: var(--k-accent);
  font-size: 1.4rem;
}

.stat strong {
  font-size: 1.4rem;
  line-height: 1.1;
}

.stat span {
  color: var(--k-muted);
  font-size: 0.85rem;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(290px, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.panel {
  padding: 1.25rem;
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.panel-link {
  color: var(--k-accent);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
}

/* Pedidos */
.order-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.order-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 0.5rem;
  border-top: 1px solid var(--k-border);
  color: var(--k-text);
  text-decoration: none;
  transition: background 0.15s ease;
}

.order-list li:first-child .order-row {
  border-top: 0;
}

.order-row:hover {
  border-radius: 12px;
  background: var(--k-accent-soft);
}

.order-thumbs {
  display: flex;
  flex-shrink: 0;
}

.order-thumbs img {
  width: 44px;
  height: 44px;
  border: 2px solid var(--k-card);
  border-radius: 10px;
  object-fit: cover;
}

.order-thumbs img + img {
  margin-left: -18px;
}

.order-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.order-info span {
  color: var(--k-muted);
  font-size: 0.85rem;
}

.order-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.2rem;
}

.status {
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--k-success-soft);
  color: var(--k-success);
  font-size: 0.75rem;
  font-weight: 700;
}

.chev {
  color: var(--k-muted);
}

.orders-empty {
  padding: 2rem 1rem;
  text-align: center;
}

.orders-empty ion-icon {
  font-size: 2.6rem;
  color: var(--k-accent);
}

.orders-empty p {
  color: var(--k-muted);
}

/* Datos */
.details {
  margin: 0;
}

.details div + div {
  margin-top: 0.9rem;
}

.details dt {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--k-muted);
  font-size: 0.8rem;
  font-weight: 600;
}

.details dd {
  margin: 0.2rem 0 0 1.4rem;
  overflow-wrap: break-word;
  font-size: 0.92rem;
}

.details dd.email-dd {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.details dd.missing {
  color: var(--k-muted);
  font-style: italic;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 0.25rem;
  border: 0;
  border-top: 1px solid var(--k-border);
  background: none;
  color: var(--k-text);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}

.action-row:first-of-type {
  border-top: 0;
}

.action-row ion-icon:first-child {
  color: var(--k-accent);
  font-size: 1.2rem;
}

.action-row .chev {
  margin-left: auto;
}

.action-row.danger,
.action-row.danger ion-icon:first-child {
  color: var(--ion-color-danger);
}

@media (max-width: 820px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .hero-inner {
    flex-direction: column;
    text-align: center;
  }

  .hero-meta {
    justify-content: center;
  }

  .stats {
    gap: 0.6rem;
  }

  .stat {
    grid-template-columns: 1fr;
    justify-items: center;
    padding: 0.85rem 0.5rem;
    text-align: center;
  }

  .stat ion-icon {
    grid-row: auto;
    margin-bottom: 0.35rem;
  }

  .order-thumbs img + img {
    display: none;
  }
}
</style>
