import { watch } from 'vue';
import type { Pinia } from 'pinia';
import { useAuthStore } from './auth';
import { useCartStore } from './cart';
import { useWishlistStore } from './wishlist';
import { useOutfitsStore } from './outfits';

/**
 * Mantiene el carrito y la lista de deseos asociados al usuario con sesión:
 * al entrar se cargan los suyos (sumando lo que tenía como invitado) y al
 * salir se vuelve a los del invitado.
 */
export function syncUserScopedStores(pinia: Pinia) {
  const auth = useAuthStore(pinia);
  const cart = useCartStore(pinia);
  const wishlist = useWishlistStore(pinia);
  const outfits = useOutfitsStore(pinia);

  watch(
    () => auth.currentUser?.uid ?? null,
    (uid) => {
      cart.switchOwner(uid);
      wishlist.switchOwner(uid);
      outfits.switchOwner(uid);
    },
    { immediate: true },
  );
}
