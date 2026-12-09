import { defineStore } from 'pinia';
import { authProviderName } from '@/config/env';
import { getAuthProvider, type AuthUser, type SocialProvider } from '@/services/auth';
import { readJSON, writeJSON } from '@/utils/storage';

/**
 * Datos de perfil que el proveedor de autenticación no guarda
 * (dirección de envío, teléfono sin verificar). Se guardan por usuario.
 */
export interface ProfileExtras {
  address?: string | null;
  phoneNumber?: string | null;
}

export type User = AuthUser & { address: string | null };

export interface ProfileForm {
  displayName: string;
  photoURL: string;
  phoneNumber: string;
  address: string;
}

const extrasKey = (uid: string) => `kinisi.profile.${uid}`;

// Promesa compartida de la primera comprobación de sesión.
// Vive fuera del estado para que no sea reactiva ni se serialice.
let initPromise: Promise<void> | null = null;

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: null as User | null,
    /** true cuando ya se ha restaurado (o descartado) la sesión guardada */
    authReady: false,
    /** 'demo' si no hay Firebase configurado: cuentas locales del navegador */
    providerName: authProviderName,
  }),

  getters: {
    isAuthenticated: (state) => state.currentUser !== null,
    isDemoMode: (state) => state.providerName === 'demo',
  },

  actions: {
    /**
     * Restaura la sesión persistida y mantiene el store sincronizado con el
     * proveedor. Es idempotente: las llamadas siguientes devuelven la misma
     * promesa, que se resuelve cuando se conoce el estado inicial.
     */
    init(): Promise<void> {
      if (!initPromise) {
        initPromise = (async () => {
          const provider = await getAuthProvider();
          this.providerName = provider.name;
          await new Promise<void>((resolve) => {
            provider.onAuthChange(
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
          // Si la autenticación no carga, la app sigue funcionando como invitado
          console.error('No se pudo inicializar la autenticación:', error);
          this.authReady = true;
        });
      }
      return initPromise;
    },

    setUser(user: AuthUser | null) {
      if (!user) {
        this.currentUser = null;
        return;
      }
      const extras = readJSON<ProfileExtras>(extrasKey(user.uid), {});
      this.currentUser = {
        ...user,
        phoneNumber: extras.phoneNumber || user.phoneNumber,
        address: extras.address ?? null,
      };
    },

    async login(email: string, password: string) {
      const provider = await getAuthProvider();
      this.setUser(await provider.signIn(email.trim(), password));
    },

    async register(displayName: string, email: string, password: string) {
      const provider = await getAuthProvider();
      this.setUser(await provider.signUp(email.trim(), password, displayName.trim()));
    },

    async loginWithSocial(socialProvider: SocialProvider) {
      const provider = await getAuthProvider();
      this.setUser(await provider.signInWithSocial(socialProvider));
    },

    async resetPassword(email: string) {
      const provider = await getAuthProvider();
      await provider.sendPasswordReset(email.trim());
    },

    async updateProfile(form: ProfileForm) {
      if (!this.currentUser) return;
      // Se copian los valores antes de cualquier await: el formulario puede
      // cambiar mientras el proveedor notifica la actualización del usuario.
      const extras: ProfileExtras = {
        phoneNumber: form.phoneNumber.trim() || null,
        address: form.address.trim() || null,
      };
      const profile = {
        displayName: form.displayName.trim() || null,
        photoURL: form.photoURL.trim() || null,
      };
      writeJSON(extrasKey(this.currentUser.uid), extras);
      const provider = await getAuthProvider();
      this.setUser(await provider.updateProfile(profile));
    },

    async changePassword(currentPassword: string, newPassword: string) {
      const provider = await getAuthProvider();
      await provider.changePassword(currentPassword, newPassword);
    },

    async logout() {
      const provider = await getAuthProvider();
      // Solo se limpia el estado local si el proveedor cerró la sesión de verdad;
      // si falla, el error llega a quien llamó y la sesión sigue coherente.
      await provider.signOut();
      this.currentUser = null;
    },
  },
});

/** Solo para tests: permite volver a ejecutar init() con mocks nuevos. */
export function resetAuthInit() {
  initPromise = null;
}
