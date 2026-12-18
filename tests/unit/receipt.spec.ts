import { beforeEach, describe, expect, test, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { buildReceipt, escapeHtml } from '@/services/mail/receipt';
import { OUTBOX_KEY, findInOutbox, sendReceipt } from '@/services/mail';
import { useOrdersStore, type Order } from '@/stores/orders';
import { useCartStore } from '@/stores/cart';
import { products } from '@/data/products';
import { roundMoney } from '@/utils/pricing';

const order = (overrides: Partial<Order> = {}): Order => ({
  id: 'KIN-2612-ABCDE',
  userId: 'u1',
  date: '2026-12-10T10:30:00.000Z',
  items: [
    { ...products[0], quantity: 2, selectedSize: 'M' },
    { ...products[14], quantity: 1, selectedSize: 'Única' },
  ],
  subtotal: 204.98,
  shipping: 0,
  total: 204.98,
  paymentMethod: 'Tarjeta de crédito o débito',
  shippingAddress: 'Calle de Prueba 1, 08001 Barcelona',
  contactName: 'Ana Prueba',
  phone: '600 123 456',
  email: 'ana@example.test',
  ...overrides,
});

// Intl separa importe y símbolo con un espacio no separable; \s lo incluye
const normalize = (text: string) => text.replace(/[^\S\n]/g, ' ');

describe('comprobante de compra', () => {
  test('incluye pedido, líneas, totales, envío y enlace al pedido', () => {
    const { subject, html, text } = buildReceipt(order(), { origin: 'https://kinisi.example' });
    expect(subject).toContain('KIN-2612-ABCDE');
    const plain = normalize(text);
    expect(plain).toContain('Vestido Étereo (talla M) 2 × 89,99 € = 179,98 €');
    expect(plain).toContain('Total (IVA incluido): 204,98 €');
    expect(plain).toContain('Envío: Gratis');
    expect(html).toContain('https://kinisi.example/orders/KIN-2612-ABCDE');
    // Las imágenes llevan URL absoluta para que carguen en el cliente de correo
    expect(html).toContain('src="https://kinisi.example/vestido_violeta.jpg"');
  });

  test('escapa los datos del cliente en el HTML', () => {
    const { html } = buildReceipt(
      order({ contactName: '<script>alert(1)</script>', shippingAddress: 'Calle "Mayor" & 1' }),
      { origin: 'https://kinisi.example' },
    );
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('Calle &quot;Mayor&quot; &amp; 1');
    expect(escapeHtml(`'`)).toBe('&#39;');
  });

  test('muestra el coste de envío cuando no es gratis', () => {
    const { text } = buildReceipt(order({ subtotal: 25, shipping: 4.95, total: 29.95 }), { origin: 'https://x.es' });
    expect(normalize(text)).toContain('Envío: 4,95 €');
  });
});

describe('envío del comprobante (modo demo)', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  test('sin proveedor configurado se guarda en la bandeja local', async () => {
    const result = await sendReceipt(order(), 'ana@example.test', 'https://kinisi.example');
    expect(result.status).toBe('simulated');
    const saved = findInOutbox('KIN-2612-ABCDE');
    expect(saved?.to).toBe('ana@example.test');
    expect(saved?.html).toContain('Ver mi pedido');
  });

  test('rechaza correos no válidos', async () => {
    await expect(sendReceipt(order(), 'no-es-un-correo')).rejects.toThrow('no es válida');
  });

  test('el store registra el resultado en el pedido', async () => {
    const orders = useOrdersStore();
    orders.addOrder(order());
    const receipt = await orders.sendReceipt('KIN-2612-ABCDE');
    expect(receipt?.status).toBe('simulated');
    expect(orders.orders[0].receipt).toMatchObject({ to: 'ana@example.test', status: 'simulated' });
    // Persistido para verlo después de recargar
    expect(JSON.parse(localStorage.getItem('kinisi.orders') ?? '[]')[0].receipt.status).toBe('simulated');
  });

  test('un fallo de envío queda como "failed" sin lanzar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const orders = useOrdersStore();
    orders.addOrder(order());
    const receipt = await orders.sendReceipt('KIN-2612-ABCDE', 'mal@correo');
    expect(receipt?.status).toBe('failed');
    expect(receipt?.error).toBeTruthy();
  });

  test('la bandeja guarda como mucho 20 correos', async () => {
    for (let i = 0; i < 25; i++) await sendReceipt(order({ id: `KIN-${i}` }), 'ana@example.test');
    expect(JSON.parse(localStorage.getItem(OUTBOX_KEY) ?? '[]')).toHaveLength(20);
  });
});

describe('importes', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  test('roundMoney elimina restos de coma flotante', () => {
    expect(roundMoney(0.1 * 3)).toBe(0.3);
    expect(roundMoney(1.005)).toBe(1.01);
  });

  test('el total del carrito queda en céntimos exactos', () => {
    const cart = useCartStore();
    cart.addItem({ ...products[6], quantity: 3, selectedSize: 'M' }); // 62,99 × 3
    cart.addItem({ ...products[1], quantity: 1, selectedSize: 'S' }); // 79,99
    expect(cart.totalPrice).toBe(268.96);
    expect(cart.grandTotal).toBe(268.96);
  });
});
