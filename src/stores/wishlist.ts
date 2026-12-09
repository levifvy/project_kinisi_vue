import { defineStore } from 'pinia';
import { readJSON, writeJSON } from '@/utils/storage';

const STORAGE_KEY = 'wishlist';

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    /** Ids de producto guardados, el más reciente primero */
    ids: readJSON<number[]>(STORAGE_KEY, []),
  }),

  getters: {
    count: (state) => state.ids.length,
    has: (state) => (productId: number) => state.ids.includes(productId),
  },

  actions: {
    toggle(productId: number) {
      this.ids = this.ids.includes(productId)
        ? this.ids.filter((id) => id !== productId)
        : [productId, ...this.ids];
      writeJSON(STORAGE_KEY, this.ids);
    },
    remove(productId: number) {
      this.ids = this.ids.filter((id) => id !== productId);
      writeJSON(STORAGE_KEY, this.ids);
    },
  },
});
