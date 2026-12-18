export type DanceStyleId = 'salon' | 'latino' | 'urbano' | 'swing' | 'contemporaneo';
export type LookGender = 'mujer' | 'hombre';
export type GenderFilter = 'todos' | LookGender;

export interface CuratedOutfit {
  id: string;
  styleId: DanceStyleId;
  gender: LookGender;
  name: string;
  tip: string;
  productIds: number[];
}

export interface DanceStyle {
  id: DanceStyleId;
  name: string;
  tag: string;
  description: string;
  image: string;
  /** Prendas especialmente recomendadas en el combinador según género */
  recommended: Record<LookGender, number[]>;
}

export const DANCE_STYLES: DanceStyle[] = [
  {
    id: 'salon',
    name: 'Salón y gala',
    tag: 'Vals · Tango · Competición',
    description: 'Caída fluida, cortes elegantes y detalles luminosos pensados para giros amplios bajo los focos.',
    image: '/vestido_violeta.jpg',
    recommended: {
      mujer: [1, 4, 17, 18, 21, 23],
      hombre: [10, 11, 13, 17, 21, 22],
    },
  },
  {
    id: 'latino',
    name: 'Latino',
    tag: 'Salsa · Bachata · Kizomba',
    description: 'Tejidos ligeros y cortes cómodos que acompañan cada vuelta, cadera y desplazamiento rápido.',
    image: '/camisa_violeta_hombre.jpg',
    recommended: {
      mujer: [2, 3, 17, 18, 22],
      hombre: [10, 12, 13, 14, 17, 19],
    },
  },
  {
    id: 'urbano',
    name: 'Urbano',
    tag: 'Hip-hop · Commercial · Breaking',
    description: 'Siluetas holgadas, capas con carácter y calzado ligero para máxima libertad en estudio y calle.',
    image: '/jersey_capucha.jpg',
    recommended: {
      mujer: [5, 7, 8, 9, 16, 20, 24],
      hombre: [5, 6, 8, 9, 16, 19, 20, 24],
    },
  },
  {
    id: 'swing',
    name: 'Swing y escenario',
    tag: 'Lindy hop · Charlestón · Show',
    description: 'Presencia escénica, textura y sombreros protagonistas para rematar coreografías inolvidables.',
    image: '/sombrero_brillo_mujer.jpg',
    recommended: {
      mujer: [1, 3, 4, 17, 18, 21, 23],
      hombre: [10, 11, 12, 13, 17, 21, 22],
    },
  },
  {
    id: 'contemporaneo',
    name: 'Contemporáneo y ensayo',
    tag: 'Contemporáneo · Jazz · Estudio',
    description: 'Prendas suaves, transpirables y versátiles para sesiones largas de ensayo y trabajo de suelo.',
    image: '/jersey_bruma.jpg',
    recommended: {
      mujer: [5, 7, 12, 15, 16, 20],
      hombre: [6, 7, 12, 15, 16, 20],
    },
  },
];

export const CURATED_OUTFITS: CuratedOutfit[] = [
  // Salón y gala
  {
    id: 'salon-m-1',
    styleId: 'salon',
    gender: 'mujer',
    name: 'Noche de Vals',
    tip: 'La gasa del Vestido Étereo dibuja el giro mientras los detalles en ébano y ópalo enmarcan la silueta.',
    productIds: [1, 18, 17, 21],
  },
  {
    id: 'salon-m-2',
    styleId: 'salon',
    gender: 'mujer',
    name: 'Gala Lunar',
    tip: 'Terciopelo con pedrería y toque de brillo en el sombrero para brillar en competición o exhibición.',
    productIds: [4, 23, 18],
  },
  {
    id: 'salon-h-1',
    styleId: 'salon',
    gender: 'hombre',
    name: 'Tango Cobalto',
    tip: 'Camisa limpia en algodón orgánico con pantalón recto cobalto: porte clásico y comodidad en pista.',
    productIds: [13, 11, 17, 21],
  },
  // Latino
  {
    id: 'latino-m-1',
    styleId: 'latino',
    gender: 'mujer',
    name: 'Atardecer de Salsa',
    tip: 'Satén ligero con espalda drapeada para mantener frescura y movimiento natural en cada vuelta.',
    productIds: [2, 18, 22],
  },
  {
    id: 'latino-h-1',
    styleId: 'latino',
    gender: 'hombre',
    name: 'Bachata Boreal',
    tip: 'Lino estampado fresco combinado con pantalón slim y zapatillas ligeras para bailar toda la noche.',
    productIds: [14, 10, 17, 19],
  },
  // Urbano
  {
    id: 'urbano-m-1',
    styleId: 'urbano',
    gender: 'mujer',
    name: 'Estudio Nocturno',
    tip: 'Corte oversize en púrpura oscuro y pantalón cargo resistente para coreografías potentes y suelo.',
    productIds: [5, 9, 20, 24],
  },
  {
    id: 'urbano-h-1',
    styleId: 'urbano',
    gender: 'hombre',
    name: 'Flow Crepúsculo',
    tip: 'Capas ligeras con tonos degradados y amortiguación avanzada en cada salto o transición.',
    productIds: [8, 9, 19, 24],
  },
  // Swing y escenario
  {
    id: 'swing-m-1',
    styleId: 'swing',
    gender: 'mujer',
    name: 'Show Aurora',
    tip: 'Chiffon con caída degradada y sombrero de copa brillante para captar todas las miradas desde el escenario.',
    productIds: [3, 23, 17, 21],
  },
  {
    id: 'swing-h-1',
    styleId: 'swing',
    gender: 'hombre',
    name: 'Clásico de Swing',
    tip: 'Pantalón de lino transpirable, camisa oxford y sombrero protagonista para un aire retro impecable.',
    productIds: [13, 12, 22, 21],
  },
  // Contemporáneo y ensayo
  {
    id: 'contemp-m-1',
    styleId: 'contemporaneo',
    gender: 'mujer',
    name: 'Ensayo Bruma',
    tip: 'Mezcla suave de cashmere con pantalón fluido para calentar y transicionar con libertad total.',
    productIds: [7, 12, 15, 20],
  },
  {
    id: 'contemp-h-1',
    styleId: 'contemporaneo',
    gender: 'hombre',
    name: 'Warm-up Nórdico',
    tip: 'Abrigo de punto natural para antes de clase con pantalón ligero y zapatillas cómodas.',
    productIds: [6, 12, 16, 20],
  },
];

export const getDanceStyle = (id: DanceStyleId): DanceStyle => DANCE_STYLES.find((s) => s.id === id) ?? DANCE_STYLES[0];
