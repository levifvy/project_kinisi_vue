import { defineStore } from 'pinia';
import type { CartItem } from '@/types';
import { readJSON, removeKey, writeJSON } from '@/utils/storage';
import { sendReceipt } from '@/services/mail';

export type PaymentMethodId = 'card' | 'paypal' | 'cod';

export const PAYMENT_METHODS: Record<PaymentMethodId, { label: string; description: string }> = {
  card: { label: 'Tarjeta de crédito o débito', description: 'Visa, Mastercard o American Express' },
  paypal: { label: 'PayPal', description: 'Paga con tu cuenta de PayPal' },
  cod: { label: 'Contra reembolso', description: 'Pagas en efectivo al recibir el pedido' },
};

export type ReceiptStatus = 'sending' | 'sent' | 'simulated' | 'failed';

/** Estado del comprobante enviado por correo */
export interface ReceiptInfo {
  to: string;
  status: ReceiptStatus;
  /** Fecha del último intento */
  updatedAt: string;
  error?: string;
}

export interface Order {
  id: string;
  /** Usuario que hizo el pedido (pedidos antiguos pueden no tenerlo) */
  userId?: string;
  date: string;
  items: CartItem[];
  /** Suma de artículos (pedidos antiguos: igual al total) */
  subtotal?: number;
  shipping?: number;
  total: number;
  paymentMethod: string;
  shippingAddress: string;
  contactName?: string;
  phone?: string;
  /** Correo de la cuenta al hacer el pedido */
  email?: string;
  receipt?: ReceiptInfo;
}

const STORAGE_KEY = 'kinisi.orders';
const LEGACY_STORAGE_KEY = 'orders';

function loadOrders(): Order[] {
  const legacy = readJSON<Order[] | null>(LEGACY_STORAGE_KEY, null);
  if (legacy !== null) {
    writeJSON(STORAGE_KEY, legacy);
    removeKey(LEGACY_STORAGE_KEY);
    return legacy;
  }
  return readJSON<Order[]>(STORAGE_KEY, []);
}

/** Número de pedido corto y legible: KIN-2412-AB12C */
export function createOrderId(date = new Date()): string {
  const ym = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `KIN-${ym}-${rand}`;
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: loadOrders(),
  }),
  getters: {
    /** Pedidos de un usuario, el más reciente primero */
    ordersFor: (state) => (userId: string | undefined) =>
      userId ? state.orders.filter((o) => o.userId === userId) : [],
  },
  actions: {
    addOrder(order: Order) {
      this.orders.unshift(order);
      this.persist();
    },

    setReceipt(orderId: string, receipt: ReceiptInfo) {
      const order = this.orders.find((o) => o.id === orderId);
      if (!order) return;
      order.receipt = receipt;
      this.persist();
    },

    /**
     * Envía (o reenvía) el comprobante del pedido y guarda el resultado en el pedido.
     * Nunca lanza: un fallo del correo no debe estropear una compra ya hecha.
     */
    async sendReceipt(orderId: string, to?: string): Promise<ReceiptInfo | undefined> {
      const order = this.orders.find((o) => o.id === orderId);
      const recipient = (to ?? order?.receipt?.to ?? order?.email ?? '').trim();
      if (!order || !recipient) return undefined;

      this.setReceipt(orderId, { to: recipient, status: 'sending', updatedAt: new Date().toISOString() });
      let receipt: ReceiptInfo;
      try {
        const { status } = await sendReceipt(order, recipient);
        receipt = { to: recipient, status, updatedAt: new Date().toISOString() };
      } catch (error) {
        console.error('No se pudo enviar el comprobante:', error);
        receipt = {
          to: recipient,
          status: 'failed',
          updatedAt: new Date().toISOString(),
          error: error instanceof Error ? error.message : String(error),
        };
      }
      this.setReceipt(orderId, receipt);
      return receipt;
    },

    persist() {
      writeJSON(STORAGE_KEY, this.orders);
    },
  },
});
