// src/stores/auth.ts
import { defineStore } from 'pinia';
import type { Product } from '@/types';

// Añadir tipo seguro para metadata
interface UserMetadata {
    creationTime?: string;
    lastSignInTime?: string;
  }
  
  interface User {
    uid: string;
    email?: string | null;
    displayName?: string | null;
    photoURL?: string | null;
    phoneNumber?: string | null;
    address?: string | null;
    metadata?: UserMetadata;
  }
export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: null as User | null,
  }),
  actions: {
    async logout() {
      // Implementación básica de logout
      this.currentUser = null;
      localStorage.removeItem('authToken');
    }
  }
});