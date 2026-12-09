import { defineStore } from 'pinia';
import type { CartItem } from '@/types';
import { readJSON, writeJSON } from '@/utils/storage';

export type PaymentMethodId = 'card' | 'paypal' | 'cod';

export const PAYMENT_METHODS: Record<PaymentMethodId, { label: string; description: string }> = {
  card: { label: 'Tarjeta de crédito o débito', description: 'Visa, Mastercard o American Express' },
  paypal: { label: 'PayPal', description: 'Paga con tu cuenta de PayPal' },
  cod: { label: 'Contra reembolso', description: 'Pagas en efectivo al recibir el pedido' },
};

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
}

const STORAGE_KEY = 'orders';

/** Número de pedido corto y legible: KIN-2412-AB12C */
export function createOrderId(date = new Date()): string {
  const ym = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `KIN-${ym}-${rand}`;
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: readJSON<Order[]>(STORAGE_KEY, []),
  }),
  getters: {
    /** Pedidos de un usuario, el más reciente primero */
    ordersFor: (state) => (userId: string | undefined) =>
      userId ? state.orders.filter((o) => o.userId === userId) : [],
  },
  actions: {
    addOrder(order: Order) {
      this.orders.unshift(order);
      writeJSON(STORAGE_KEY, this.orders);
    },
  },
});
