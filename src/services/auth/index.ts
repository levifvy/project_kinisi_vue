import { authProviderName } from '@/config/env';
import type { AuthProvider } from './types';

export * from './types';

let providerPromise: Promise<AuthProvider> | null = null;

/**
 * Carga (una sola vez) el proveedor de autenticación activo. El SDK de
 * Firebase se importa de forma dinámica para no pesar en la carga inicial.
 */
export function getAuthProvider(): Promise<AuthProvider> {
  if (!providerPromise) {
    providerPromise =
      authProviderName === 'firebase'
        ? import('./firebaseProvider').then((m) => m.firebaseProvider)
        : import('./demoProvider').then((m) => m.demoProvider);
    // Si falla la carga (red caída), se permite reintentar más tarde
    providerPromise.catch(() => {
      providerPromise = null;
    });
  }
  return providerPromise;
}
