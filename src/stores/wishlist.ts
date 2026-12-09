import { defineStore } from 'pinia';
import { readJSON, removeKey, writeJSON } from '@/utils/storage';
import { readGuest, scopedKey } from './userScoped';

const PREFIX = 'wishlist';

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    /** Usuario dueño de la lista (null = invitado) */
    ownerId: null as string | null,
    /** Ids de producto guardados, el más reciente primero */
    ids: readGuest<number[]>(PREFIX, 'wishlist', []),
  }),

  getters: {
    count: (state) => state.ids.length,
    has: (state) => (productId: number) => state.ids.includes(productId),
  },

  actions: {
    /** Cambia de dueño al iniciar o cerrar sesión, fusionando lo guardado como invitado. */
    switchOwner(ownerId: string | null) {
      if (ownerId === this.ownerId) return;
      const guestIds = this.ownerId === null ? this.ids : [];
      this.ownerId = ownerId;
      const ownIds = readJSON<number[]>(scopedKey(PREFIX, ownerId), []);
      this.ids = ownerId ? [...guestIds.filter((id) => !ownIds.includes(id)), ...ownIds] : ownIds;
      if (ownerId && guestIds.length) removeKey(scopedKey(PREFIX, null));
      this.save();
    },
    toggle(productId: number) {
      this.ids = this.ids.includes(productId) ? this.ids.filter((id) => id !== productId) : [productId, ...this.ids];
      this.save();
    },
    add(productId: number) {
      if (!this.ids.includes(productId)) this.toggle(productId);
    },
    remove(productId: number) {
      this.ids = this.ids.filter((id) => id !== productId);
      this.save();
    },
    save() {
      writeJSON(scopedKey(PREFIX, this.ownerId), this.ids);
    },
  },
});
