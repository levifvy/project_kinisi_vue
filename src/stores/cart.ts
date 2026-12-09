import { defineStore } from 'pinia';
import type { CartItem } from '@/types';
import { readJSON, writeJSON } from '@/utils/storage';

const STORAGE_KEY = 'cart';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: readJSON<CartItem[]>(STORAGE_KEY, []),
  }),

  actions: {
    addItem(item: CartItem) {
      const existing = this.items.find((i) => i.id === item.id && i.selectedSize === item.selectedSize);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        this.items.push({ ...item });
      }
      this.saveToLocalStorage();
    },

    /** Fija la cantidad de una línea; con 0 o menos la elimina. */
    setQuantity(id: number, size: string, quantity: number) {
      if (quantity <= 0) {
        this.removeItem(id, size);
        return;
      }
      const line = this.items.find((i) => i.id === id && i.selectedSize === size);
      if (line) {
        line.quantity = quantity;
        this.saveToLocalStorage();
      }
    },

    removeItem(id: number, size: string) {
      this.items = this.items.filter((i) => !(i.id === id && i.selectedSize === size));
      this.saveToLocalStorage();
    },

    clearCart() {
      this.items = [];
      this.saveToLocalStorage();
    },

    saveToLocalStorage() {
      writeJSON(STORAGE_KEY, this.items);
    },
  },

  getters: {
    totalPrice: (state) => state.items.reduce((total, item) => total + item.price * item.quantity, 0),

    isItemInCart: (state) => (productId: number, size: string) =>
      state.items.some((item) => item.id === productId && item.selectedSize === size),

    totalItems: (state) => state.items.reduce((total, item) => total + item.quantity, 0),
  },
});
