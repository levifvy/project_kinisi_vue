import { defineStore } from 'pinia';
import type { CartItem } from '@/types';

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
    orders: JSON.parse(localStorage.getItem('orders') || '[]') as Order[],
  }),
  actions: {
    addOrder(order: Order) {
      this.orders.unshift(order);
      localStorage.setItem('orders', JSON.stringify(this.orders));
    }
  }
});
