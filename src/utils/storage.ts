/**
 * Acceso seguro a localStorage: nunca lanza (modo privado, cuota llena,
 * JSON corrupto...) y devuelve el valor por defecto si algo falla.
 */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`No se pudo guardar "${key}" en localStorage`, error);
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* sin almacenamiento disponible: nada que borrar */
  }
}
