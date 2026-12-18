import { beforeEach, describe, expect, test } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useCartStore } from '@/stores/cart';
import { products } from '@/data/products';
import type { CartItem } from '@/types';

const item = (size: string, quantity = 1): CartItem => ({
  ...products[0],
  selectedSize: size,
  quantity,
});

describe('cart store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  test('suma cantidades del mismo producto y talla', () => {
    const cart = useCartStore();
    cart.addItem(item('M', 1));
    cart.addItem(item('M', 2));
    expect(cart.items).toHaveLength(1);
    expect(cart.totalItems).toBe(3);
    expect(cart.totalPrice).toBeCloseTo(products[0].price * 3);
  });

  test('removeItem solo elimina la talla indicada', () => {
    const cart = useCartStore();
    cart.addItem(item('S'));
    cart.addItem(item('M'));
    cart.removeItem(products[0].id, 'S');
    expect(cart.items.map((i) => i.selectedSize)).toEqual(['M']);
    expect(cart.isItemInCart(products[0].id, 'M')).toBe(true);
    expect(cart.isItemInCart(products[0].id, 'S')).toBe(false);
  });
});
