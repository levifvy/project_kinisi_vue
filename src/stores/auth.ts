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

// Promesa compartida de la primera comprobación de sesión de Firebase.
// Vive fuera del estado para que no sea reactiva ni se serialice.
let initPromise: Promise<void> | null = null;

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: null as User | null,
    // true cuando Firebase ya ha restaurado (o descartado) la sesión guardada
    authReady: false,
  }),
  getters: {
    isAuthenticated: (state) => state.currentUser !== null,
  },
  actions: {
    /**
     * Restaura la sesión persistida por Firebase y mantiene el store
     * sincronizado con onAuthStateChanged. Es idempotente: las llamadas
     * siguientes devuelven la misma promesa, que se resuelve cuando Firebase
     * informa del estado inicial.
     */
    init(): Promise<void> {
      if (!initPromise) {
        initPromise = (async () => {
          const [{ auth }, { onAuthStateChanged }] = await Promise.all([
            import('@/firebase'),
            import('firebase/auth'),
          ]);
          await new Promise<void>((resolve) => {
            onAuthStateChanged(
              auth,
              (user) => {
                this.setUser(user);
                this.authReady = true;
                resolve();
              },
              (error) => {
                console.error('Error al restaurar la sesión:', error);
                this.authReady = true;
                resolve();
              },
            );
          });
        })().catch((error) => {
          // Si Firebase no carga, la app sigue funcionando como invitado
          console.error('No se pudo inicializar la autenticación:', error);
          this.authReady = true;
        });
      }
      return initPromise;
    },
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
      // Import dinámico: Firebase solo se carga cuando se usa
      const [{ auth }, { signOut }] = await Promise.all([
        import('@/firebase'),
        import('firebase/auth'),
      ]);
      // Solo se limpia el estado local si Firebase cerró la sesión de verdad;
      // si falla, el error llega a quien llamó y la sesión sigue coherente.
      await signOut(auth);
      this.currentUser = null;
      localStorage.removeItem('authToken');
    }
  }
});

// Solo para tests: permite volver a ejecutar init() con mocks nuevos
export function resetAuthInit() {
  initPromise = null;
}
