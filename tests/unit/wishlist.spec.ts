import { beforeEach, describe, expect, test } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useWishlistStore } from '@/stores/wishlist';
import { useCartStore } from '@/stores/cart';
import { products } from '@/data/products';
import { shippingFor, remainingForFreeShipping } from '@/utils/pricing';

describe('wishlist store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  test('toggle añade y quita, y persiste en localStorage', () => {
    const wishlist = useWishlistStore();
    wishlist.toggle(3);
    wishlist.toggle(5);
    expect(wishlist.ids).toEqual([5, 3]);
    expect(wishlist.has(3)).toBe(true);
    wishlist.toggle(3);
    expect(wishlist.has(3)).toBe(false);
    expect(JSON.parse(localStorage.getItem('kinisi.wishlist.guest') ?? '[]')).toEqual([5]);
  });
});

describe('cart store: cantidades', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  test('setQuantity actualiza y con 0 elimina la línea', () => {
    const cart = useCartStore();
    cart.addItem({ ...products[0], selectedSize: 'M', quantity: 1 });
    cart.setQuantity(products[0].id, 'M', 4);
    expect(cart.totalItems).toBe(4);
    cart.setQuantity(products[0].id, 'M', 0);
    expect(cart.items).toHaveLength(0);
  });

  test('un carrito corrupto en localStorage no rompe la app', () => {
    localStorage.setItem('cart', '{no es json');
    setActivePinia(createPinia());
    expect(useCartStore().items).toEqual([]);
  });
});

describe('carrito y deseos por usuario', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  test('al entrar se suma el carrito del invitado y al salir no se ve el del usuario', () => {
    const cart = useCartStore();
    cart.addItem({ ...products[0], selectedSize: 'M', quantity: 1 });
    cart.switchOwner('ana');
    expect(cart.totalItems).toBe(1);
    cart.addItem({ ...products[1], selectedSize: 'S', quantity: 2 });

    cart.switchOwner(null);
    expect(cart.items).toEqual([]);

    cart.switchOwner('ana');
    expect(cart.totalItems).toBe(3);

    cart.switchOwner('bea');
    expect(cart.items).toEqual([]);
  });

  test('la lista de deseos es de cada cuenta', () => {
    const wishlist = useWishlistStore();
    wishlist.toggle(1);
    wishlist.switchOwner('ana');
    wishlist.toggle(2);
    expect(wishlist.ids).toEqual([2, 1]);
    wishlist.switchOwner('bea');
    expect(wishlist.count).toBe(0);
    wishlist.switchOwner('ana');
    expect(wishlist.has(1)).toBe(true);
  });

  test('migra el carrito guardado con la clave antigua', () => {
    localStorage.setItem('cart', JSON.stringify([{ ...products[0], selectedSize: 'M', quantity: 2 }]));
    setActivePinia(createPinia());
    expect(useCartStore().totalItems).toBe(2);
    expect(localStorage.getItem('cart')).toBeNull();
  });
});

describe('envío', () => {
  test('gratis desde el umbral y sin coste con el carrito vacío', () => {
    expect(shippingFor(0)).toBe(0);
    expect(shippingFor(30)).toBe(4.95);
    expect(shippingFor(60)).toBe(0);
    expect(remainingForFreeShipping(45)).toBe(15);
  });
});
