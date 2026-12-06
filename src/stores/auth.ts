// src/stores/auth.ts
import { defineStore } from 'pinia';
import type { User as FirebaseUser } from 'firebase/auth';

interface UserMetadata {
  creationTime?: string;
  lastSignInTime?: string;
}

export interface User {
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
    setUser(user: FirebaseUser | null) {
      this.currentUser = user
        ? {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            phoneNumber: user.phoneNumber,
            metadata: {
              creationTime: user.metadata.creationTime,
              lastSignInTime: user.metadata.lastSignInTime,
            },
          }
        : null;
    },
    async logout() {
      try {
        // Import dinámico: Firebase solo se carga cuando se usa
        const [{ auth }, { signOut }] = await Promise.all([
          import('@/firebase'),
          import('firebase/auth'),
        ]);
        await signOut(auth);
      } finally {
        this.currentUser = null;
        localStorage.removeItem('authToken');
      }
    }
  }
});
