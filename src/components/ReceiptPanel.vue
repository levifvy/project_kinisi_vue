<template>
  <section class="k-card panel receipt" aria-labelledby="receipt-title">
    <h3 id="receipt-title" class="k-section-title">Comprobante</h3>

    <p class="state" :class="state.tone" role="status" aria-live="polite">
      <ion-spinner v-if="receipt?.status === 'sending'" name="crescent" aria-hidden="true" />
      <ion-icon v-else :icon="state.icon" aria-hidden="true" />
      <span>
        {{ state.text }}
        <strong v-if="state.email" class="email" :title="state.email">{{ state.email }}</strong>{{ ' '
        }}<small v-if="state.detail">{{ state.detail }}</small>
      </span>
    </p>

    <form v-if="editing" class="other" novalidate @submit.prevent="sendTo(otherEmail)">
      <label :for="inputId">Enviar a otro correo</label>
      <div class="other-row">
        <input
          :id="inputId"
          v-model="otherEmail"
          type="email"
          autocomplete="email"
          inputmode="email"
          placeholder="tucorreo@ejemplo.com"
          :aria-invalid="otherError ? 'true' : undefined"
        />
        <button type="submit" class="k-btn" :disabled="busy">Enviar</button>
      </div>
      <small v-if="otherError" class="error" role="alert">{{ otherError }}</small>
    </form>

    <div class="buttons">
      <button type="button" class="link-btn" @click="viewReceipt">
        <ion-icon :icon="documentTextOutline" aria-hidden="true" />Ver comprobante
      </button>
      <button type="button" class="link-btn" :disabled="busy || !defaultEmail" @click="sendTo(defaultEmail)">
        <ion-icon :icon="refreshOutline" aria-hidden="true" />{{ receipt ? 'Reenviar' : 'Enviar' }}
      </button>
      <button type="button" class="link-btn" :aria-expanded="editing" @click="toggleEditing">
        <ion-icon :icon="mailOutline" aria-hidden="true" />Otro correo
      </button>
    </div>

    <ion-modal :is-open="viewing" class="receipt-modal" @did-dismiss="viewing = false">
      <ion-header>
        <ion-toolbar>
          <ion-title>Comprobante {{ order.id }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="printReceipt">
              <ion-icon slot="start" :icon="printOutline" aria-hidden="true" />Imprimir
            </ion-button>
            <ion-button aria-label="Cerrar" @click="viewing = false">
              <ion-icon slot="icon-only" :icon="closeOutline" aria-hidden="true" />
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="receipt-content">
        <!-- Sin scripts: solo se permite acceder al documento para imprimirlo -->
        <iframe
          ref="frame"
          class="receipt-frame"
          title="Comprobante de compra"
          sandbox="allow-same-origin allow-modals"
          :srcdoc="receiptHtml"
        ></iframe>
      </ion-content>
    </ion-modal>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonSpinner,
  IonTitle,
  IonToolbar,
  toastController,
} from '@ionic/vue';
import {
  alertCircleOutline,
  checkmarkCircleOutline,
  closeOutline,
  documentTextOutline,
  mailOutline,
  printOutline,
  refreshOutline,
} from 'ionicons/icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { buildReceipt } from '@/services/mail';
import { useOrdersStore, type Order } from '@/stores/orders';
import { isValidEmail } from '@/utils/authErrors';

const props = defineProps<{ order: Order; fallbackEmail?: string | null }>();

const ordersStore = useOrdersStore();
const inputId = `receipt-email-${Math.random().toString(36).slice(2, 8)}`;

const receipt = computed(() => props.order.receipt);
const defaultEmail = computed(() => receipt.value?.to || props.order.email || props.fallbackEmail || '');
const busy = computed(() => receipt.value?.status === 'sending');

const when = (iso: string) => format(new Date(iso), 'd MMM, HH:mm', { locale: es });

const state = computed(() => {
  const r = receipt.value;
  if (!r) return { tone: '', icon: mailOutline, text: 'Aún no se ha enviado el comprobante de este pedido.' };
  switch (r.status) {
    case 'sending':
      return { tone: '', icon: mailOutline, text: 'Enviando el comprobante a', email: r.to };
    case 'sent':
      return { tone: 'ok', icon: checkmarkCircleOutline, text: 'Enviado a', email: r.to, detail: when(r.updatedAt) };
    case 'simulated':
      return {
        tone: 'demo',
        icon: documentTextOutline,
        text: 'Comprobante disponible para',
        email: r.to,
        detail: 'listo para consultar o imprimir pulsando «Ver comprobante».',
      };
    default:
      return {
        tone: 'bad',
        icon: alertCircleOutline,
        text: 'No pudimos enviarlo a',
        email: r.to,
        detail: 'Comprueba tu conexión y pulsa «Reenviar».',
      };
  }
});

const editing = ref(false);
const otherEmail = ref('');
const otherError = ref('');

const toggleEditing = () => {
  editing.value = !editing.value;
  otherEmail.value = '';
  otherError.value = '';
};

const sendTo = async (email: string) => {
  otherError.value = '';
  if (!isValidEmail(email)) {
    otherError.value = 'Introduce un correo válido.';
    return;
  }
  const result = await ordersStore.sendReceipt(props.order.id, email);
  if (result && result.status !== 'failed') editing.value = false;
  const message =
    result?.status === 'sent'
      ? `Comprobante enviado a ${result.to}`
      : result?.status === 'simulated'
        ? `Comprobante actualizado para ${result.to}`
        : 'No se pudo enviar el comprobante';
  const toast = await toastController.create({ message, duration: 2500, cssClass: 'kinisi-toast' });
  await toast.present();
};

// El comprobante se ve dentro de la app (también en la app nativa) y se puede imprimir o guardar como PDF
const viewing = ref(false);
const frame = ref<HTMLIFrameElement | null>(null);
const receiptHtml = computed(() =>
  viewing.value ? buildReceipt(props.order, { origin: window.location.origin }).html : '',
);

const viewReceipt = () => {
  viewing.value = true;
};

const printReceipt = () => {
  frame.value?.contentWindow?.print();
};
</script>

<style scoped>
.receipt-modal {
  --width: min(680px, 100%);
  --height: min(860px, 100%);
  --background: #f4eff9;
  --backdrop-opacity: 0.72;
  --border-radius: 18px;
}

.receipt-content {
  --background: #f4eff9;
  background: #f4eff9;
}

.receipt-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #f4eff9;
}

.state {
  display: flex;
  gap: 0.6rem;
  margin: 0 0 0.9rem;
  color: var(--k-muted);
  line-height: 1.45;
}

.state ion-icon,
.state ion-spinner {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin-top: 0.05rem;
  font-size: 1.25rem;
}

.state.ok ion-icon {
  color: var(--k-success, #2dd36f);
}

.state.demo ion-icon {
  color: var(--k-accent);
}

.state.bad ion-icon {
  color: var(--ion-color-danger);
}

.email {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  color: var(--k-text);
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}

.state small {
  display: block;
  margin-top: 0.15rem;
  font-size: 0.82rem;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0;
  border: 0;
  background: none;
  color: var(--k-accent);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.link-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.link-btn:focus-visible {
  outline: 2px solid var(--k-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.other {
  margin-bottom: 0.9rem;
}

.other label {
  display: block;
  margin-bottom: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.other-row {
  display: flex;
  gap: 0.5rem;
}

.other input {
  flex: 1;
  min-width: 0;
  padding: 0 0.8rem;
  min-height: 42px;
  border: 1px solid var(--k-border);
  border-radius: 10px;
  background: transparent;
  color: var(--k-text);
  font: inherit;
}

.other input:focus {
  outline: 2px solid var(--k-accent);
  outline-offset: 0;
}

.other .k-btn {
  min-height: 42px;
  padding: 0 1rem;
}

.error {
  display: block;
  margin-top: 0.3rem;
  color: var(--ion-color-danger);
}
</style>

<style>
ion-modal.receipt-modal {
  --background: #f4eff9;
  --backdrop-opacity: 0.72;
}
</style>
