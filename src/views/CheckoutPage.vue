<template>
  <ion-page>
    <AppHeader />

    <ion-content class="k-page">
      <PageShell>
        <div class="k-container">
          <CheckoutSteps :current="2" />

          <div v-if="!cart.items.length" class="k-empty k-card">
            <ion-icon :icon="bagHandleOutline" aria-hidden="true" />
            <h2>No hay nada que pagar</h2>
            <p>Tu carrito está vacío. Añade alguna prenda para continuar.</p>
            <router-link to="/catalog" class="k-btn">Ver la colección</router-link>
          </div>

          <form v-else class="layout" novalidate @submit.prevent="placeOrder">
            <div class="sections">
              <h1 class="k-page-title">Envío y pago</h1>
              <p class="k-page-subtitle">Revisa tus datos y confirma el pedido en un solo paso.</p>

              <!-- 1. Contacto -->
              <section class="k-card block" aria-labelledby="contact-title">
                <h2 id="contact-title" class="k-section-title"><span class="num">1</span>Datos de contacto</h2>
                <div class="fields two">
                  <ion-input
                    v-model="form.name"
                    label="Nombre y apellidos"
                    label-placement="floating"
                    fill="outline"
                    autocomplete="name"
                    :class="{ 'ion-invalid ion-touched': submitted && !form.name.trim() }"
                    error-text="Indica quién recibe el pedido"
                  />
                  <ion-input
                    v-model="form.phone"
                    label="Teléfono"
                    label-placement="floating"
                    fill="outline"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    :class="{ 'ion-invalid ion-touched': submitted && !phoneValid }"
                    error-text="Introduce un teléfono válido"
                    helper-text="Para avisarte de la entrega"
                  />
                </div>
                <p class="email-line">
                  <ion-icon :icon="mailOutline" aria-hidden="true" />
                  Enviaremos la confirmación a <strong>{{ authStore.currentUser?.email }}</strong>
                </p>
              </section>

              <!-- 2. Dirección -->
              <section class="k-card block" aria-labelledby="address-title">
                <h2 id="address-title" class="k-section-title"><span class="num">2</span>Dirección de envío</h2>
                <ion-textarea
                  v-model="form.address"
                  label="Calle, número, piso, código postal y ciudad"
                  label-placement="floating"
                  fill="outline"
                  autocomplete="street-address"
                  :auto-grow="true"
                  :rows="2"
                  :class="{ 'ion-invalid ion-touched': submitted && !form.address.trim() }"
                  error-text="Necesitamos una dirección para enviarte el pedido"
                />
                <label class="check">
                  <input v-model="form.saveToProfile" type="checkbox" />
                  <span>Guardar contacto y dirección en mi perfil para próximas compras</span>
                </label>
              </section>

              <!-- 3. Pago -->
              <section class="k-card block" aria-labelledby="pay-title">
                <h2 id="pay-title" class="k-section-title"><span class="num">3</span>Método de pago</h2>
                <div class="payments" role="radiogroup" aria-labelledby="pay-title">
                  <label
                    v-for="(method, id) in PAYMENT_METHODS"
                    :key="id"
                    class="pay"
                    :class="{ selected: form.payment === id }"
                  >
                    <input v-model="form.payment" type="radio" name="payment" :value="id" />
                    <ion-icon :icon="paymentIcons[id]" class="pay-icon" aria-hidden="true" />
                    <span class="pay-text">
                      <strong>{{ method.label }}</strong>
                      <span>{{ method.description }}</span>
                    </span>
                    <ion-icon v-if="form.payment === id" :icon="checkmarkCircle" class="pay-check" aria-hidden="true" />
                  </label>
                </div>
                <p class="demo-note">
                  <ion-icon :icon="informationCircleOutline" aria-hidden="true" />
                  Tienda de demostración: el pago es simulado y no se realiza ningún cargo.
                </p>
              </section>
            </div>

            <!-- Resumen -->
            <aside class="summary k-card" aria-labelledby="summary-title">
              <header class="summary-head">
                <h2 id="summary-title" class="k-section-title">Tu pedido</h2>
                <router-link to="/cart" class="edit-link">Editar</router-link>
              </header>

              <ul class="mini-lines">
                <li v-for="item in cart.items" :key="`${item.id}-${item.selectedSize}`">
                  <span class="mini-img">
                    <img :src="item.image" alt="" />
                    <span class="qty">{{ item.quantity }}</span>
                  </span>
                  <span class="mini-text">
                    <strong>{{ item.name }}</strong>
                    <span>Talla {{ item.selectedSize }}</span>
                  </span>
                  <span class="mini-price">{{ formatPrice(item.price * item.quantity) }}</span>
                </li>
              </ul>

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

              <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

              <button type="submit" class="k-btn k-btn-block place" :disabled="placing">
                <ion-spinner v-if="placing" name="crescent" />
                <template v-else>
                  <ion-icon :icon="lockClosedOutline" aria-hidden="true" />
                  Confirmar y pagar {{ formatPrice(cart.grandTotal) }}
                </template>
              </button>
              <p class="legal">Al confirmar aceptas las condiciones de compra de Κίνηση.</p>
            </aside>
          </form>
        </div>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { IonContent, IonIcon, IonInput, IonPage, IonSpinner, IonTextarea, onIonViewWillEnter } from '@ionic/vue';
import {
  bagHandleOutline,
  cardOutline,
  cashOutline,
  checkmarkCircle,
  informationCircleOutline,
  lockClosedOutline,
  logoPaypal,
  mailOutline,
} from 'ionicons/icons';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import CheckoutSteps from '@/components/CheckoutSteps.vue';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { PAYMENT_METHODS, createOrderId, useOrdersStore, type PaymentMethodId } from '@/stores/orders';
import { formatPrice } from '@/utils/format';

const router = useRouter();
const authStore = useAuthStore();
const cart = useCartStore();
const ordersStore = useOrdersStore();

const paymentIcons: Record<PaymentMethodId, string> = { card: cardOutline, paypal: logoPaypal, cod: cashOutline };

const form = reactive({
  name: '',
  phone: '',
  address: '',
  payment: 'card' as PaymentMethodId,
  saveToProfile: true,
});
const submitted = ref(false);
const placing = ref(false);
const errorMessage = ref('');

// Se rellena con los datos del perfil cada vez que se entra al checkout
// o cuando la sesión termina de restaurarse
const fillForm = () => {
  const user = authStore.currentUser;
  form.name = user?.displayName ?? '';
  form.phone = user?.phoneNumber ?? '';
  form.address = user?.address ?? '';
  // Si ya hay dirección guardada no hace falta volver a guardarla
  form.saveToProfile = !user?.address;
  submitted.value = false;
  errorMessage.value = '';
};
onIonViewWillEnter(fillForm);
watch(() => authStore.currentUser?.uid, fillForm, { immediate: true });

const phoneValid = computed(() => /^[+\d][\d\s-]{6,}$/.test(form.phone.trim()));
const formValid = computed(() => Boolean(form.name.trim() && form.address.trim() && phoneValid.value));

const placeOrder = async () => {
  submitted.value = true;
  errorMessage.value = '';
  if (!formValid.value) {
    errorMessage.value = 'Revisa los campos marcados antes de continuar.';
    return;
  }
  if (!cart.items.length || placing.value) return;

  placing.value = true;
  try {
    const user = authStore.currentUser;
    if (form.saveToProfile && user) {
      await authStore.updateProfile({
        displayName: form.name,
        photoURL: user.photoURL ?? '',
        phoneNumber: form.phone,
        address: form.address,
      });
    }

    const order = {
      id: createOrderId(),
      userId: user?.uid,
      date: new Date().toISOString(),
      // Solo lo necesario de cada prenda (sin descripción)
      items: cart.items.map(({ description: _description, ...item }) => ({ ...item })),
      subtotal: cart.totalPrice,
      shipping: cart.shipping,
      total: cart.grandTotal,
      paymentMethod: PAYMENT_METHODS[form.payment].label,
      shippingAddress: form.address.trim(),
      contactName: form.name.trim(),
      phone: form.phone.trim(),
      email: user?.email ?? undefined,
    };
    ordersStore.addOrder(order);
    cart.clearCart();
    // El comprobante se envía en segundo plano; el detalle del pedido muestra cómo va
    if (order.email) void ordersStore.sendReceipt(order.id);
    // replace: al volver atrás no se regresa a un checkout ya pagado
    await router.replace({ path: `/orders/${order.id}`, query: { nuevo: '1' } });
  } catch (error) {
    console.error('No se pudo completar el pedido:', error);
    errorMessage.value = 'No se pudo completar el pedido. Inténtalo de nuevo.';
  } finally {
    placing.value = false;
  }
};
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 1.5rem;
  align-items: start;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.block {
  padding: 1.35rem;
}

.k-section-title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--k-accent-soft);
  color: var(--k-accent);
  font-size: 0.85rem;
}

.fields {
  display: grid;
  gap: 1rem;
}

.fields.two {
  grid-template-columns: 1fr 1fr;
}

ion-input,
ion-textarea {
  --border-radius: 12px;
  --highlight-color-focused: var(--k-accent);
}

.email-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin: 1rem 0 0;
  color: var(--k-muted);
  font-size: 0.88rem;
}

.email-line strong {
  color: var(--k-text);
}

.check {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  margin-top: 1rem;
  font-size: 0.9rem;
  cursor: pointer;
}

.check input {
  width: 18px;
  height: 18px;
  margin-top: 1px;
  accent-color: var(--k-accent);
}

/* Métodos de pago */
.payments {
  display: grid;
  gap: 0.75rem;
}

.pay {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 1rem;
  border: 1.5px solid var(--k-border);
  border-radius: 14px;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
}

.pay:hover {
  border-color: var(--k-accent);
}

.pay.selected {
  border-color: var(--k-accent);
  background: var(--k-accent-soft);
}

.pay input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.pay:has(input:focus-visible) {
  outline: 3px solid #c75aef;
  outline-offset: 2px;
}

.pay-icon {
  color: var(--k-accent);
  font-size: 1.5rem;
}

.pay-text {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.pay-text span {
  color: var(--k-muted);
  font-size: 0.85rem;
}

.pay-check {
  color: var(--k-accent);
  font-size: 1.4rem;
}

.demo-note {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 1rem 0 0;
  color: var(--k-muted);
  font-size: 0.82rem;
}

/* Resumen */
.summary {
  position: sticky;
  top: 1rem;
  padding: 1.35rem;
}

.summary-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.edit-link {
  color: var(--k-accent);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
}

.mini-lines {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  max-height: 290px;
  margin: 0 0 1rem;
  padding: 0 0 1rem;
  overflow-y: auto;
  border-bottom: 1px solid var(--k-border);
  list-style: none;
}

.mini-lines li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.mini-img {
  position: relative;
  flex-shrink: 0;
}

.mini-img img {
  display: block;
  width: 52px;
  height: 64px;
  border-radius: 10px;
  object-fit: cover;
}

.qty {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--k-accent-strong);
  color: var(--k-card);
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}

.mini-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  font-size: 0.88rem;
}

.mini-text span {
  color: var(--k-muted);
  font-size: 0.8rem;
}

.mini-price {
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
}

.error {
  margin: 0.75rem 0 0;
  color: var(--ion-color-danger);
  font-size: 0.88rem;
}

.place {
  margin-top: 1.1rem;
}

.legal {
  margin: 0.75rem 0 0;
  color: var(--k-muted);
  font-size: 0.75rem;
  text-align: center;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .summary {
    position: static;
  }
}

@media (max-width: 560px) {
  .fields.two {
    grid-template-columns: 1fr;
  }
}
</style>
