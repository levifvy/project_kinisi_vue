import { defineStore } from 'pinia';
import type { CartItem } from '@/types';
import { readJSON, removeKey, writeJSON } from '@/utils/storage';
import { roundMoney, shippingFor } from '@/utils/pricing';
import { readGuest, scopedKey } from './userScoped';

const PREFIX = 'cart';

const sameLine = (a: CartItem, id: number, size: string) => a.id === id && a.selectedSize === size;

export const useCartStore = defineStore('cart', {
  state: () => ({
    /** Usuario dueño del carrito (null = invitado) */
    ownerId: null as string | null,
    items: readGuest<CartItem[]>(PREFIX, 'cart', []),
  }),

  getters: {
    totalPrice: (state) => roundMoney(state.items.reduce((total, item) => total + item.price * item.quantity, 0)),
    shipping(): number {
      return shippingFor(this.totalPrice);
    },
    grandTotal(): number {
      return roundMoney(this.totalPrice + this.shipping);
    },
    isItemInCart: (state) => (productId: number, size: string) =>
      state.items.some((item) => sameLine(item, productId, size)),
    totalItems: (state) => state.items.reduce((total, item) => total + item.quantity, 0),
  },

  actions: {
    /**
     * Cambia de dueño al iniciar o cerrar sesión. Al entrar, lo que el
     * invitado tenía en el carrito se suma al carrito guardado de la cuenta.
     */
    switchOwner(ownerId: string | null) {
      if (ownerId === this.ownerId) return;
      const guestItems = this.ownerId === null ? this.items : [];
      this.ownerId = ownerId;
      this.items = readJSON<CartItem[]>(scopedKey(PREFIX, ownerId), []);
      if (ownerId && guestItems.length) {
        guestItems.forEach((item) => this.addItem(item));
        removeKey(scopedKey(PREFIX, null));
      }
      this.saveToLocalStorage();
    },

    addItem(item: CartItem) {
      const existing = this.items.find((i) => sameLine(i, item.id, item.selectedSize));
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
      const line = this.items.find((i) => sameLine(i, id, size));
      if (line) {
        line.quantity = quantity;
        this.saveToLocalStorage();
      }
    },

    removeItem(id: number, size: string) {
      this.items = this.items.filter((i) => !sameLine(i, id, size));
      this.saveToLocalStorage();
    },

    clearCart() {
      this.items = [];
      this.saveToLocalStorage();
    },

    saveToLocalStorage() {
      writeJSON(scopedKey(PREFIX, this.ownerId), this.items);
    },
  },
});
