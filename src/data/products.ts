import type { Product } from '@/types';

export const products: Product[] = [
  // Vestidos
  {
    id: 1,
    name: 'Vestido Étereo',
    category: 'Vestidos',
    price: 89.99,
    image: '/vestido_violeta.jpg',
    description:
      'Vestido vaporoso en gasa de seda con detalles de encaje francés. Corte imperio y mangas abullonadas. Ideal para eventos de gala.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 2,
    name: 'Vestido Coral',
    category: 'Vestidos',
    price: 79.99,
    image: '/vestido_coral.jpg',
    description:
      'Vestido largo en satén liso con brillo perlado, escote halter, fajín de pedrería y abertura lateral fluida para giros amplios.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 3,
    name: 'Vestido Aurora',
    category: 'Vestidos',
    price: 95.0,
    image: '/vestido_aurora.jpg',
    description: 'Maxivestido en chiffon con degradado de colores al atardecer. Incluye cinturón ajustable de seda.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 4,
    name: 'Vestido Lunar',
    category: 'Vestidos',
    price: 105.99,
    image: '/vestido_lunar.jpg',
    description:
      'Vestido cocktail en terciopelo midnight blue con aplicaciones de pedrería. Silueta bodycon y escote corazón.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },

  // Jerseys
  {
    id: 5,
    name: 'Jersey Capucha',
    category: 'Jersey',
    price: 55.0,
    image: '/jersey_premiun.jpg',
    description: 'Jersey oversize en lana merino color púrpura oscuro. Cuello bajo y costuras reforzadas.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 6,
    name: 'Jersey Nórdico',
    category: 'Jersey',
    price: 60.5,
    image: '/jersey_nordico.jpg',
    description: 'Jersey grueso con patrón de punto tradicional noruego. Material: 70% lana, 30% alpaca.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 7,
    name: 'Jersey Bruma',
    category: 'Jersey',
    price: 62.99,
    image: '/jersey_bruma.jpg',
    description: 'Jersey ligero en punto de cable con mezcla de cashmere. Color gris bruma con detalles en contraste.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 8,
    name: 'Jersey Crepúsculo',
    category: 'Jersey',
    price: 59.99,
    image: '/jersey_crepusculo.jpg',
    description: 'Jersey de lana con diseño de tonos degradados al atardecer.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },

  // Pantalones
  {
    id: 9,
    name: 'Pantalón Terra',
    category: 'Pantalones',
    price: 49.99,
    image: '/pantalon_terra.jpg',
    description: 'Pantalón cargo en algodón encerado color tierra. Múltiples bolsillos funcionales.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 10,
    name: 'Pantalón Áureo',
    category: 'Pantalones',
    price: 52.0,
    image: '/pantalon_aureo.jpg',
    description: 'Pantalón de vestir en tono dorado con corte slim.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 11,
    name: 'Pantalón Cobalto',
    category: 'Pantalones',
    price: 54.99,
    image: '/pantalon_cobalto.jpg',
    description: 'Pantalón recto en azul cobalto, ideal para ocasiones formales.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 12,
    name: 'Pantalón Horizonte',
    category: 'Pantalones',
    price: 58.0,
    image: '/pantalon_horizonte.jpg',
    description: 'Pantalón casual de lino, ideal para el verano.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },

  // Camisas
  {
    id: 13,
    name: 'Camisa Alba',
    category: 'Camisas',
    price: 35.0,
    image: '/camisa_alba.jpg',
    description: 'Camisa oxford en algodón orgánico blanco puro.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 14,
    name: 'Camisa Boreal',
    category: 'Camisas',
    price: 38.0,
    image: '/camisa_boreal.jpg',
    description: 'Camisa de lino con estampado boreal en tonos fríos.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },

  // Accesorios
  {
    id: 15,
    name: 'Bufanda Aurora',
    category: 'Accesorios',
    price: 25.0,
    image: '/bufanda_aurora.jpg',
    description: 'Bufanda de lana con diseño inspirado en auroras boreales.',
    sizes: ['Única'],
  },
  {
    id: 16,
    name: 'Gorro Invernal',
    category: 'Accesorios',
    price: 20.0,
    image: '/gorro_invernal.jpg',
    description: 'Gorro de lana merino con pompón de pelo natural.',
    sizes: ['Única'],
  },
  {
    id: 17,
    name: 'Cinturón Ópalo',
    category: 'Accesorios',
    price: 18.0,
    image: '/cinturon_opalo.jpg',
    description: 'Cinturón de cuero con hebilla de ópalo.',
    sizes: ['Única'],
  },
  {
    id: 18,
    name: 'Collar Ébano',
    category: 'Accesorios',
    price: 22.5,
    image: '/collar_ebano.jpg',
    description: 'Collar de madera de ébano con detalles de plata.',
    sizes: ['Única'],
  },

  // Zapatos
  {
    id: 19,
    name: 'Zapatillas Nebulosa',
    category: 'Zapatos',
    price: 75.0,
    image: '/zapatillas_nebulosa.jpg',
    description: 'Zapatillas runner con suela EVA y malla transpirable.',
    sizes: ['36', '38', '40', '42', '44'],
  },
  {
    id: 20,
    name: 'Zapatillas Deportivas',
    category: 'Zapatos',
    price: 70.0,
    image: '/zapatillas_deportivas.jpg',
    description: 'Zapatillas deportivas ligeras con amortiguación avanzada.',
    sizes: ['36', '38', '40', '42', '44'],
  },
  {
    id: 21,
    name: 'Botas Crepúsculo',
    category: 'Zapatos',
    price: 95.0,
    image: '/botas_crepusculo.jpg',
    description: 'Botas de cuero con suela resistente y acabado envejecido.',
    sizes: ['36', '38', '40', '42', '44'],
  },

  // Sombreros
  {
    id: 22,
    name: 'Sombrero Bailarín',
    category: 'Sombreros',
    price: 45.0,
    image: '/sombrero_bailarin.jpg',
    description:
      'Sombrero de ala ancha con detalles de encaje y flores. Ideal para un look bohemio y sofisticado en eventos al aire libre.',
    sizes: ['Única'],
  },
  {
    id: 23,
    name: 'Sombrero Brillo Mujer',
    category: 'Sombreros',
    price: 50.0,
    image: '/sombrero_brillo_mujer.jpg',
    description:
      'Sombrero de copa alta con detalles brillantes, perfecto para dar un toque glamouroso a tu outfit de noche.',
    sizes: ['Única'],
  },
  {
    id: 24,
    name: 'Sombrero Esencia',
    category: 'Sombreros',
    price: 40.0,
    image: '/sombrero_esencia.jpg',
    description:
      'Sombrero de fieltro en tono neutro con un diseño minimalista. Ideal para ocasiones casuales y para complementar cualquier look.',
    sizes: ['Única'],
  },
];
