const priceFormatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

/** Formatea un importe en euros: 1234.5 → "1234,50 €". */
export const formatPrice = (value: number): string => priceFormatter.format(value);
