import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { CURATED_OUTFITS, DANCE_STYLES } from '@/data/danceStyles';
import { products } from '@/data/products';
import { useOutfitsStore } from '@/stores/outfits';

describe('danceStyles data', () => {
  const validProductIds = new Set(products.map((p) => p.id));
  const validStyleIds = new Set(DANCE_STYLES.map((s) => s.id));

  it('cada estilo tiene combinaciones sugeridas para mujer y hombre', () => {
    for (const style of DANCE_STYLES) {
      const hasMujer = CURATED_OUTFITS.some((o) => o.styleId === style.id && o.gender === 'mujer');
      const hasHombre = CURATED_OUTFITS.some((o) => o.styleId === style.id && o.gender === 'hombre');
      expect(hasMujer).toBe(true);
      expect(hasHombre).toBe(true);
    }
  });

  it('todas las combinaciones y recomendaciones apuntan a productos reales', () => {
    for (const outfit of CURATED_OUTFITS) {
      expect(validStyleIds.has(outfit.styleId)).toBe(true);
      for (const id of outfit.productIds) {
        expect(validProductIds.has(id)).toBe(true);
      }
    }
    for (const style of DANCE_STYLES) {
      for (const id of [...style.recommended.mujer, ...style.recommended.hombre]) {
        expect(validProductIds.has(id)).toBe(true);
      }
    }
  });
});

describe('outfits store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('guarda y elimina colecciones personalizadas', () => {
    const store = useOutfitsStore();
    const saved = store.saveOutfit({
      name: 'Mi noche de salsa',
      styleId: 'latino',
      gender: 'mujer',
      items: [{ productId: 2, size: 'M' }],
    });
    expect(store.count).toBe(1);
    expect(store.outfits[0].name).toBe('Mi noche de salsa');
    store.removeOutfit(saved.id);
    expect(store.count).toBe(0);
  });

  it('fusiona las colecciones de invitado al iniciar sesión', () => {
    const store = useOutfitsStore();
    store.saveOutfit({
      name: 'Look invitado',
      styleId: 'urbano',
      gender: 'hombre',
      items: [{ productId: 8, size: 'L' }],
    });
    store.switchOwner('user-1');
    expect(store.count).toBe(1);
    expect(store.outfits[0].name).toBe('Look invitado');
    expect(JSON.parse(localStorage.getItem('kinisi.outfits.user-1') ?? '[]')).toHaveLength(1);
  });
});
