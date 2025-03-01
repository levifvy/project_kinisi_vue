import { defineStore } from 'pinia';
import type { CartItem } from '@/types'; // Importación corregida
import type { Product } from '@/types';


export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: string;
  shippingAddress: string;
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [] as Order[],
  }),
  actions: {
    addOrder(order: Order) {
      this.orders.unshift(order);
    }
  }
});