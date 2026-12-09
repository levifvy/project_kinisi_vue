import { initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { authEmulatorUrl, firebaseConfig, isFirebaseConfigured } from '@/config/env';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

/**
 * Devuelve la instancia de Firebase Auth, creándola la primera vez.
 * Se inicializa de forma perezosa para que una configuración ausente o
 * incorrecta no rompa la carga de ninguna página.
 */
export function getFirebaseAuth(): Auth {
  if (!isFirebaseConfigured) {
    throw Object.assign(new Error('Firebase no está configurado'), { code: 'auth/invalid-api-key' });
  }
  if (!auth) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    auth.languageCode = 'es';
    if (authEmulatorUrl) {
      connectAuthEmulator(auth, authEmulatorUrl, { disableWarnings: true });
    }
  }
  return auth;
}
