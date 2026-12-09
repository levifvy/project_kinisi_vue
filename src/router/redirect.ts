/**
 * Valida un destino de redirección (?redirect=...) para aceptar solo rutas
 * internas de la app y evitar redirecciones abiertas a otros dominios.
 */
export function safeRedirect(value: unknown, fallback = '/home'): string {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  return value;
}
