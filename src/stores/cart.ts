import { defineStore } from 'pinia';
import type { CartItem } from '@/types';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: JSON.parse(localStorage.getItem('cart') || '[]') as CartItem[],
  }),
  
  actions: {
    addItem(item: CartItem) {
      const existing = this.items.find((i: CartItem) => 
        i.id === item.id && i.selectedSize === item.selectedSize
      );
      
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        this.items.push({ ...item });
      }
      this.saveToLocalStorage();
    },
    
    removeItem(id: number, size: string) {
      this.items = this.items.filter((i: CartItem) =>
        !(i.id === id && i.selectedSize === size)
      );
      this.saveToLocalStorage();
    },
    
    clearCart() {
      this.items = [];
      this.saveToLocalStorage();
    },
    
    saveToLocalStorage() {
      localStorage.setItem('cart', JSON.stringify(this.items));
    }
  },
  
  getters: {
    totalPrice: (state) => state.items.reduce((total: number, item: CartItem) => 
      total + (item.price * item.quantity), 0),
    
    isItemInCart: (state) => (productId: number, size: string) => {  
      return state.items.some((item: CartItem) => 
        item.id === productId && item.selectedSize === size
      );
    },
    
    totalItems: (state) => state.items.reduce((total: number, item: CartItem) => 
      total + item.quantity, 0)
  }
});