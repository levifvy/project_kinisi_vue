/**
 * Lectura centralizada de variables de entorno (ver .env.example).
 * Ningún otro módulo debe leer import.meta.env directamente.
 */

const read = (value: string | undefined): string => (value ?? '').trim();

export const firebaseConfig = {
  apiKey: read(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: read(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: read(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: read(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: read(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: read(import.meta.env.VITE_FIREBASE_APP_ID),
};

/** Firebase solo se usa si están los datos mínimos para inicializarlo. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
);

/** URL del emulador de Auth (p. ej. http://127.0.0.1:9099). Vacío = no se usa. */
export const authEmulatorUrl = read(import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_URL);

/**
 * Proveedor de autenticación activo:
 * - 'firebase' si hay configuración de Firebase.
 * - 'demo' en caso contrario: cuentas locales guardadas en el navegador, solo para
 *   desarrollo y demostraciones. Se puede forzar con VITE_AUTH_PROVIDER=demo.
 */
export type AuthProviderName = 'firebase' | 'demo';

export const authProviderName: AuthProviderName =
  read(import.meta.env.VITE_AUTH_PROVIDER) === 'demo' || !isFirebaseConfigured ? 'demo' : 'firebase';
