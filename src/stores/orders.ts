import { defineStore } from 'pinia';
import type { CartItem } from '@/types';
import { readJSON, writeJSON } from '@/utils/storage';

export interface Order {
  id: string;
  /** Usuario que hizo el pedido (pedidos antiguos pueden no tenerlo) */
  userId?: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: string;
  shippingAddress: string;
}

const STORAGE_KEY = 'orders';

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
