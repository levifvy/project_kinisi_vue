<template>
  <ion-page>
    <AppHeader />

    <ion-content class="catalog">
      <PageShell>
        <!-- Una sola barra compacta: título + filtros. Se queda fija al hacer scroll -->
        <div class="catalog-bar">
          <div class="bar-inner">
            <div class="bar-heading">
              <h1 class="bar-title">{{ selectedCategory === 'Todos' ? 'Toda la colección' : selectedCategory }}</h1>
              <span class="bar-count"
                >{{ filteredProducts.length }} {{ filteredProducts.length === 1 ? 'prenda' : 'prendas' }}</span
              >
            </div>

            <div class="filters" role="group" aria-label="Filtrar por categoría">
              <button
                v-for="category in categories"
                :key="category"
                type="button"
                class="filter-chip"
                :class="{ active: selectedCategory === category }"
                :aria-pressed="selectedCategory === category"
                @click="selectCategory(category)"
              >
                {{ category }}
              </button>
            </div>
          </div>
        </div>

        <section class="catalog-body" aria-label="Productos">
          <div class="catalog-tools">
            <label class="search-box">
              <ion-icon :icon="searchOutline" aria-hidden="true" />
              <input
                v-model="searchQuery"
                type="search"
                placeholder="Buscar prenda..."
                aria-label="Buscar en el catálogo"
              />
              <button
                v-if="searchQuery"
                type="button"
                class="search-clear"
                aria-label="Limpiar búsqueda"
                @click="searchQuery = ''"
              >
                <ion-icon :icon="closeOutline" aria-hidden="true" />
              </button>
            </label>

            <label class="sort-box">
              <span class="sr-only">Ordenar productos</span>
              <select v-model="sortBy" aria-label="Ordenar productos">
                <option value="featured">Relevancia</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="name-asc">Nombre: A–Z</option>
              </select>
            </label>
          </div>

          <div v-if="filteredProducts.length === 0" class="empty">
            <p>No hemos encontrado prendas con esos filtros.</p>
            <button type="button" class="k-btn-ghost" @click="resetFilters">Limpiar filtros</button>
          </div>

          <ul v-else class="product-grid">
            <li v-for="product in filteredProducts" :key="product.id" class="product-item">
              <!-- Toda la tarjeta lleva al detalle, donde se elige la talla -->
              <router-link
                class="product-card"
                :to="{ name: 'ProductDetail', params: { id: product.id } }"
                :aria-label="`${product.name}, ${formatPrice(product.price)}. Ver detalle y elegir talla`"
              >
                <div class="media">
                  <img :src="product.image" alt="" class="media-img" loading="lazy" />
                  <span class="media-tag">{{ product.category }}</span>
                  <span v-if="inCart(product)" class="media-incart">
                    <ion-icon :icon="checkmark" aria-hidden="true" /> En el carrito
                  </span>
                </div>

                <div class="info">
                  <div class="info-row">
                    <h2 class="name">{{ product.name }}</h2>
                    <span class="price">{{ formatPrice(product.price) }}</span>
                  </div>
                  <p class="sizes-line">{{ sizesLabel(product) }}</p>
                  <span class="card-cta">
                    {{ isOneSize(product) ? 'Ver producto' : 'Elegir talla' }}
                    <ion-icon :icon="arrowForward" aria-hidden="true" />
                  </span>
                </div>
              </router-link>
              <!-- Fuera del enlace: un botón no puede ir dentro de otro elemento interactivo -->
              <WishlistButton class="card-wish" :product-id="product.id" :product-name="product.name" />
            </li>
          </ul>
        </section>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { ref, computed, watch } from 'vue';
import { IonPage, IonContent, IonIcon } from '@ionic/vue';
import { checkmark, arrowForward, searchOutline, closeOutline } from 'ionicons/icons';
import { useCartStore } from '@/stores/cart';
import { useRoute, useRouter } from 'vue-router';
import { products } from '@/data/products';
import type { Product } from '@/types';
import WishlistButton from '@/components/WishlistButton.vue';
import { formatPrice } from '@/utils/format';

const router = useRouter();
const route = useRoute();
const cartStore = useCartStore();

const categories = ['Todos', 'Jersey', 'Pantalones', 'Vestidos', 'Camisas', 'Accesorios', 'Zapatos', 'Sombreros'];
const categoryFromQuery = () => {
  const category = route.query.category;
  return typeof category === 'string' && categories.includes(category) ? category : 'Todos';
};
// Permite llegar desde el inicio con una categoría ya elegida (/catalog?category=Vestidos)
const selectedCategory = ref(categoryFromQuery());
// La página queda en caché: se sincroniza cada vez que se vuelve a /catalog o cambia la consulta
watch([() => route.path, () => route.query.category], () => {
  if (route.path === '/catalog') selectedCategory.value = categoryFromQuery();
});

// La categoría elegida queda en la URL para poder compartirla o volver atrás
const selectCategory = (category: string) => {
  selectedCategory.value = category;
  router.replace({ path: '/catalog', query: category === 'Todos' ? {} : { category } });
};

const searchQuery = ref('');
const sortBy = ref<'featured' | 'price-asc' | 'price-desc' | 'name-asc'>('featured');

const resetFilters = () => {
  searchQuery.value = '';
  sortBy.value = 'featured';
  selectCategory('Todos');
};

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const list = products.filter((p) => {
    const matchesCat = selectedCategory.value === 'Todos' || p.category === selectedCategory.value;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.description ?? '').toLowerCase().includes(q)
    );
  });

  if (sortBy.value === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
  if (sortBy.value === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
  if (sortBy.value === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return list;
});

const isOneSize = (product: Product) => product.sizes.length === 1;
// Resumen de tallas en la tarjeta: "Tallas XS – XL" o "Talla única"
const sizesLabel = (product: Product) =>
  isOneSize(product) ? 'Talla única' : `Tallas ${product.sizes[0]} – ${product.sizes[product.sizes.length - 1]}`;
const inCart = (product: Product) => cartStore.items.some((item) => item.id === product.id);
</script>

<style scoped>
.product-item {
  position: relative;
}

.card-wish {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
}

/* Misma paleta violeta oscuro que el inicio y la presentación */
.catalog {
  --k-night: #12061f;
  --k-plum: #2a0d45;
  --k-violet: #4b1a7a;
  --k-orchid: #c75aef;

  --k-surface: #faf8ff;
  --k-card: #ffffff;
  --k-text: #1f1430;
  --k-muted: #6b6280;
  --k-accent: #5a24d1;
  --k-border: rgba(75, 26, 122, 0.12);
  --k-chip: #f1ecfb;

  --background: var(--k-surface);
  color: var(--k-text);
}

:root.ion-palette-dark .catalog {
  --k-surface: #140a20;
  --k-card: #1f1130;
  --k-text: #f3eefc;
  --k-muted: #b7abcb;
  --k-accent: #c7a8ff;
  --k-border: rgba(199, 168, 255, 0.14);
  --k-chip: #2a1a3f;
}

/* ---------- Barra de título y filtros ---------- */
.catalog-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--k-surface) 88%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--k-border);
}

.bar-inner {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0.85rem 2rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
}

.bar-heading {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-shrink: 0;
}

.bar-title {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: 1.6rem;
  margin: 0;
  color: var(--k-text);
}

.bar-count {
  font-size: 0.85rem;
  color: var(--k-muted);
  white-space: nowrap;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-left: auto;
  padding: 2px;
}

.filters::-webkit-scrollbar {
  display: none;
}

.filter-chip {
  flex-shrink: 0;
  border: 1px solid var(--k-border);
  background: transparent;
  color: var(--k-text);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;
}

.filter-chip:hover {
  border-color: var(--k-accent);
  color: var(--k-accent);
}

.filter-chip.active {
  background: var(--k-violet);
  border-color: var(--k-violet);
  color: #fff;
}

:root.ion-palette-dark .filter-chip.active {
  background: var(--k-accent);
  border-color: var(--k-accent);
  color: var(--k-night);
}

/* ---------- Herramientas de búsqueda y orden ---------- */
.catalog-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.search-box {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  min-width: 220px;
  max-width: 380px;
  height: 44px;
  padding: 0 0.85rem;
  border: 1px solid var(--k-border);
  border-radius: 999px;
  background: var(--k-card);
  color: var(--k-muted);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.search-box:focus-within {
  border-color: var(--k-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--k-accent) 18%, transparent);
}

.search-box input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--k-text);
  font: inherit;
  font-size: 0.92rem;
}

.search-box input::-webkit-search-cancel-button {
  display: none;
}

.search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--k-muted);
  cursor: pointer;
}

.search-clear:hover {
  color: var(--k-text);
  background: var(--k-chip);
}

.sort-box {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.sort-box select {
  min-height: 44px;
  line-height: 1.25;
  padding: 0.62rem 1.1rem;
  border: 1px solid var(--k-border);
  border-radius: 999px;
  background-color: var(--k-card);
  color: var(--k-text);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
}

.sort-box select:focus-visible {
  outline: 2px solid var(--k-orchid);
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* ---------- Rejilla ---------- */
.catalog-body {
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.75rem 2rem 4rem;
}

.product-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  /* auto-fit + ancho máximo: las columnas vacías desaparecen y la rejilla
     queda centrada aunque haya pocas prendas en la categoría */
  grid-template-columns: repeat(auto-fit, minmax(230px, 290px));
  justify-content: center;
  gap: 2rem 1.5rem;
}

/* La tarjeta entera es un enlace al detalle */
.product-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--k-card);
  border: 1px solid var(--k-border);
  border-radius: 18px;
  overflow: hidden;
  color: var(--k-text);
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--k-accent) 40%, transparent);
  box-shadow: 0 18px 40px -18px rgba(75, 26, 122, 0.45);
}

.media {
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--k-chip);
}

.media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.product-card:hover .media-img {
  transform: scale(1.04);
}

.media-tag,
.media-incart {
  position: absolute;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.media-tag {
  left: 12px;
  bottom: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fff;
  background: rgba(18, 6, 31, 0.55);
}

.media-incart {
  left: 12px;
  top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--k-violet);
  background: rgba(255, 255, 255, 0.92);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 1rem 1.1rem;
  flex: 1;
}

.info-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
}

.name {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.3;
}

.price {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--k-accent);
  white-space: nowrap;
}

.sizes-line {
  margin: 0;
  font-size: 0.85rem;
  color: var(--k-muted);
}

/* Llamada a la acción: deja claro que tocando se elige la talla */
.card-cta {
  margin-top: auto;
  padding-top: 0.65rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--k-accent);
}

.card-cta ion-icon {
  transition: transform 0.2s ease;
}

.product-card:hover .card-cta ion-icon {
  transform: translateX(4px);
}

.filter-chip:focus-visible,
.product-card:focus-visible {
  outline: 2px solid var(--k-orchid);
  outline-offset: 3px;
}

.empty {
  text-align: center;
  color: var(--k-muted);
  padding: 4rem 1rem;
}

.empty p {
  margin: 0 0 1rem;
}

/* ---------- Móvil ---------- */
@media (max-width: 760px) {
  .bar-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 0.6rem;
    padding: 0.7rem 0 0.75rem;
  }

  .bar-heading {
    padding: 0 1rem;
  }

  .bar-title {
    font-size: 1.35rem;
  }

  .filters {
    flex-wrap: nowrap;
    justify-content: flex-start;
    margin-left: 0;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 1rem;
  }

  .catalog-body {
    padding: 1rem 0.75rem 3rem;
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 0.65rem;
  }

  .product-card {
    border-radius: 14px;
  }

  .info {
    padding: 0.7rem 0.75rem 0.85rem;
    gap: 0.2rem;
  }

  .info-row {
    flex-direction: column;
    gap: 0.15rem;
  }

  .name,
  .price {
    font-size: 0.95rem;
  }

  .sizes-line {
    font-size: 0.78rem;
  }

  .card-cta {
    font-size: 0.85rem;
  }

  .media-tag {
    display: none;
  }

  .media-incart {
    top: auto;
    bottom: 10px;
    left: 10px;
    font-size: 0.68rem;
    padding: 0.28rem 0.6rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .product-card,
  .media-img,
  .card-cta ion-icon {
    transition: none;
  }

  .product-card:hover,
  .product-card:hover .media-img,
  .product-card:hover .card-cta ion-icon {
    transform: none;
  }
}
</style>
