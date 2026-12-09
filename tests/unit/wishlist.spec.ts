import { beforeEach, describe, expect, test } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useWishlistStore } from '@/stores/wishlist'
import { useCartStore } from '@/stores/cart'
import { products } from '@/data/products'

describe('wishlist store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  test('toggle añade y quita, y persiste en localStorage', () => {
    const wishlist = useWishlistStore()
    wishlist.toggle(3)
    wishlist.toggle(5)
    expect(wishlist.ids).toEqual([5, 3])
    expect(wishlist.has(3)).toBe(true)
    wishlist.toggle(3)
    expect(wishlist.has(3)).toBe(false)
    expect(JSON.parse(localStorage.getItem('wishlist') ?? '[]')).toEqual([5])
  })
})

describe('cart store: cantidades', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  test('setQuantity actualiza y con 0 elimina la línea', () => {
    const cart = useCartStore()
    cart.addItem({ ...products[0], selectedSize: 'M', quantity: 1 })
    cart.setQuantity(products[0].id, 'M', 4)
    expect(cart.totalItems).toBe(4)
    cart.setQuantity(products[0].id, 'M', 0)
    expect(cart.items).toHaveLength(0)
  })

  test('un carrito corrupto en localStorage no rompe la app', () => {
    localStorage.setItem('cart', '{no es json')
    setActivePinia(createPinia())
    expect(useCartStore().items).toEqual([])
  })
})
