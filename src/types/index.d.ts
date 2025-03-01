export interface Product {
    id: number;
    name: string;
    category: string;
    price: number;
    image: string;
    description?: string;
    sizes: string[]; // Nueva propiedad
  }
  
  declare module '@/types' {
    export type { Product };
  }
  
  export type CartItem = Product & {
    quantity: number;
    selectedSize: string;
  };