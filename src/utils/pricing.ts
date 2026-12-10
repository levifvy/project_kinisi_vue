/** Reglas de precios del pedido, compartidas por carrito, checkout y detalle. */
export const FREE_SHIPPING_THRESHOLD = 60;
export const SHIPPING_COST = 4.95;

/** Redondea a céntimos para evitar restos de coma flotante (0.1 * 3 = 0.30000000000000004). */
export const roundMoney = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export const shippingFor = (subtotal: number): number =>
  subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

/** Cuánto falta para el envío gratis (0 si ya se alcanza). */
export const remainingForFreeShipping = (subtotal: number): number => Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
