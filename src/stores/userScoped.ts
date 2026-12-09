import { readJSON, removeKey, writeJSON } from '@/utils/storage';

/**
 * Utilidades para datos que pertenecen a un usuario (carrito, deseos):
 * cada cuenta tiene su propia clave y el invitado usa la suya.
 */
export const scopedKey = (prefix: string, ownerId: string | null) =>
  `kinisi.${prefix}.${ownerId ?? 'guest'}`;

/** Lee los datos del invitado, migrando la clave antigua sin prefijo si existe. */
export function readGuest<T>(prefix: string, legacyKey: string, fallback: T): T {
  const legacy = readJSON<T | null>(legacyKey, null);
  if (legacy !== null) {
    writeJSON(scopedKey(prefix, null), legacy);
    removeKey(legacyKey);
    return legacy;
  }
  return readJSON<T>(scopedKey(prefix, null), fallback);
}
