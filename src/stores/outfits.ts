import { defineStore } from 'pinia';
import type { DanceStyleId, LookGender } from '@/data/danceStyles';
import { readJSON, removeKey, writeJSON } from '@/utils/storage';
import { readGuest, scopedKey } from './userScoped';

export interface SavedOutfitItem {
  productId: number;
  size: string;
}

export interface SavedOutfit {
  id: string;
  name: string;
  styleId: DanceStyleId;
  gender: LookGender;
  items: SavedOutfitItem[];
  createdAt: string;
}

const PREFIX = 'outfits';

export const useOutfitsStore = defineStore('outfits', {
  state: () => ({
    ownerId: null as string | null,
    outfits: readGuest<SavedOutfit[]>(PREFIX, 'outfits', []),
  }),

  getters: {
    count: (state) => state.outfits.length,
  },

  actions: {
    switchOwner(ownerId: string | null) {
      if (ownerId === this.ownerId) return;
      const guestOutfits = this.ownerId === null ? this.outfits : [];
      this.ownerId = ownerId;
      const own = readJSON<SavedOutfit[]>(scopedKey(PREFIX, ownerId), []);
      if (ownerId && guestOutfits.length) {
        const existingIds = new Set(own.map((o) => o.id));
        this.outfits = [...guestOutfits.filter((o) => !existingIds.has(o.id)), ...own];
        removeKey(scopedKey(PREFIX, null));
      } else {
        this.outfits = own;
      }
      this.save();
    },

    saveOutfit(input: Omit<SavedOutfit, 'id' | 'createdAt'>): SavedOutfit {
      const outfit: SavedOutfit = {
        ...input,
        id: `look-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      this.outfits.unshift(outfit);
      this.save();
      return outfit;
    },

    removeOutfit(id: string) {
      this.outfits = this.outfits.filter((o) => o.id !== id);
      this.save();
    },

    save() {
      writeJSON(scopedKey(PREFIX, this.ownerId), this.outfits);
    },
  },
});
