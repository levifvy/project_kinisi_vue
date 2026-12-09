/** Reglas de precios del pedido, compartidas por carrito, checkout y detalle. */
export const FREE_SHIPPING_THRESHOLD = 60;
export const SHIPPING_COST = 4.95;

export const shippingFor = (subtotal: number): number =>
  subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

/** Cuánto falta para el envío gratis (0 si ya se alcanza). */
export const remainingForFreeShipping = (subtotal: number): number =>
  Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
