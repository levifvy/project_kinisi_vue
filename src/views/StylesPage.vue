<template>
  <ion-page>
    <AppHeader />

    <ion-content class="styles-page k-page">
      <PageShell>
        <!-- Hero editorial -->
        <section class="styles-hero">
          <div class="hero-inner">
            <p class="eyebrow">Asesoría de vestuario</p>
            <h1 class="hero-title">Viste cada <em>estilo de baile</em></h1>
            <p class="hero-text">
              Elige tu disciplina, descubre combinaciones pensadas para mujer y hombre o crea tu propia colección lista
              para la pista.
            </p>
          </div>
        </section>

        <!-- Selector visual de estilo de baile -->
        <section class="band selector-band" aria-label="Selecciona un estilo de baile">
          <div class="inner">
            <div class="style-pills" role="tablist" aria-label="Estilos de baile">
              <button
                v-for="style in DANCE_STYLES"
                :key="style.id"
                type="button"
                role="tab"
                class="style-pill"
                :class="{ active: selectedStyleId === style.id }"
                :aria-selected="selectedStyleId === style.id"
                @click="selectStyle(style.id)"
              >
                <img :src="style.image" alt="" class="pill-thumb" />
                <span class="pill-copy">
                  <strong>{{ style.name }}</strong>
                  <span>{{ style.tag }}</span>
                </span>
              </button>
            </div>

            <div class="style-summary">
              <div class="summary-copy">
                <h2>{{ activeStyle.name }}</h2>
                <p>{{ activeStyle.description }}</p>
              </div>
              <div class="gender-switch" role="group" aria-label="Filtrar por género">
                <button
                  v-for="opt in genderOptions"
                  :key="opt.value"
                  type="button"
                  :class="{ active: genderFilter === opt.value }"
                  :aria-pressed="genderFilter === opt.value"
                  @click="selectGender(opt.value)"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Combinaciones sugeridas -->
        <section class="band" aria-labelledby="curated-title">
          <div class="inner">
            <header class="section-head">
              <div>
                <p class="section-kicker">Propuestas de nuestros estilistas</p>
                <h2 id="curated-title" class="section-title">Combinaciones sugeridas</h2>
              </div>
              <a href="#combinador" class="k-btn-ghost" @click.prevent="scrollToCombiner">
                <ion-icon :icon="colorWandOutline" aria-hidden="true" />
                Crear la mía
              </a>
            </header>

            <div class="outfits-grid">
              <article v-for="outfit in visibleOutfits" :key="outfit.id" class="outfit-card k-card">
                <header class="outfit-head">
                  <div>
                    <span class="gender-badge" :class="outfit.gender">
                      {{ outfit.gender === 'mujer' ? 'Mujer' : 'Hombre' }}
                    </span>
                    <h3>{{ outfit.name }}</h3>
                  </div>
                  <div class="outfit-price">
                    <strong>{{ formatPrice(outfitTotal(outfit.productIds)) }}</strong>
                    <span v-if="outfitTotal(outfit.productIds) >= FREE_SHIPPING_THRESHOLD" class="ship-pill">
                      Envío gratis
                    </span>
                  </div>
                </header>

                <p class="outfit-tip">{{ outfit.tip }}</p>

                <ul class="outfit-items">
                  <li v-for="product in resolveProducts(outfit.productIds)" :key="product.id" class="outfit-item">
                    <router-link :to="{ name: 'ProductDetail', params: { id: product.id } }" class="oi-link">
                      <img :src="product.image" :alt="product.name" loading="lazy" />
                      <span class="oi-info">
                        <strong>{{ product.name }}</strong>
                        <span>{{ product.category }} · {{ formatPrice(product.price) }}</span>
                      </span>
                    </router-link>
                    <select
                      v-if="product.sizes.length > 1"
                      :value="getSize(outfit.id, product)"
                      class="mini-size"
                      :aria-label="`Talla para ${product.name}`"
                      @change="setSize(outfit.id, product.id, ($event.target as HTMLSelectElement).value)"
                    >
                      <option v-for="size in product.sizes" :key="size" :value="size">{{ size }}</option>
                    </select>
                    <span v-else class="mini-size static">Única</span>
                  </li>
                </ul>

                <footer class="outfit-actions">
                  <button type="button" class="k-btn" @click="addCuratedOutfitToCart(outfit)">
                    <ion-icon :icon="bagAddOutline" aria-hidden="true" />
                    Añadir look al carrito
                  </button>
                  <button type="button" class="k-btn-ghost" @click="customizeOutfit(outfit)">
                    <ion-icon :icon="colorWandOutline" aria-hidden="true" />
                    Personalizar
                  </button>
                </footer>
              </article>
            </div>
          </div>
        </section>

        <!-- Combinador interactivo -->
        <section id="combinador" ref="combinerRef" class="band band-alt" aria-labelledby="combiner-title">
          <div class="inner">
            <header class="section-head">
              <div>
                <p class="section-kicker">Estudio interactivo</p>
                <h2 id="combiner-title" class="section-title">Crea tu combinación para {{ activeStyle.name }}</h2>
              </div>
              <div class="gender-switch compact" role="group" aria-label="Género de tu combinación">
                <button
                  type="button"
                  :class="{ active: builderGender === 'mujer' }"
                  :aria-pressed="builderGender === 'mujer'"
                  @click="builderGender = 'mujer'"
                >
                  Para mujer
                </button>
                <button
                  type="button"
                  :class="{ active: builderGender === 'hombre' }"
                  :aria-pressed="builderGender === 'hombre'"
                  @click="builderGender = 'hombre'"
                >
                  Para hombre
                </button>
              </div>
            </header>

            <div class="combiner-layout">
              <!-- Selector de prendas -->
              <div class="picker">
                <div class="picker-bar">
                  <div class="cat-chips" role="group" aria-label="Filtrar prendas del combinador">
                    <button
                      v-for="cat in builderCategories"
                      :key="cat"
                      type="button"
                      class="chip"
                      :class="{ active: builderCategory === cat }"
                      :aria-pressed="builderCategory === cat"
                      @click="builderCategory = cat"
                    >
                      {{ cat }}
                    </button>
                  </div>
                  <label class="rec-toggle">
                    <input v-model="onlyRecommended" type="checkbox" />
                    <span>Solo recomendadas</span>
                  </label>
                </div>

                <ul v-if="builderCatalog.length" class="picker-grid">
                  <li v-for="product in builderCatalog" :key="product.id">
                    <button
                      type="button"
                      class="pick-card"
                      :class="{ selected: isInBuilder(product.id) }"
                      :aria-pressed="isInBuilder(product.id)"
                      @click="toggleBuilderItem(product)"
                    >
                      <span class="pick-media">
                        <img :src="product.image" :alt="product.name" loading="lazy" />
                        <span v-if="isRecommended(product.id)" class="rec-badge">Ideal</span>
                        <span v-if="isInBuilder(product.id)" class="check-badge" aria-hidden="true">
                          <ion-icon :icon="checkmark" />
                        </span>
                      </span>
                      <span class="pick-body">
                        <span class="pick-cat">{{ product.category }}</span>
                        <strong class="pick-name">{{ product.name }}</strong>
                        <span class="pick-price">{{ formatPrice(product.price) }}</span>
                      </span>
                    </button>
                  </li>
                </ul>
                <p v-else class="empty-picker">
                  No hay prendas recomendadas en esta categoría. Desactiva «Solo recomendadas» para ver todo el
                  catálogo.
                </p>
              </div>

              <!-- Resumen del look -->
              <aside class="board k-card" aria-labelledby="board-title">
                <div class="board-head">
                  <div>
                    <h3 id="board-title" class="k-section-title">Tu combinación</h3>
                    <p class="board-meta">
                      {{ activeStyle.name }} · {{ builderGender === 'mujer' ? 'Mujer' : 'Hombre' }}
                    </p>
                  </div>
                  <button v-if="builderItems.length" type="button" class="clear-btn" @click="clearBuilder">
                    Vaciar
                  </button>
                </div>

                <div v-if="!builderItems.length" class="board-empty">
                  <ion-icon :icon="shirtOutline" aria-hidden="true" />
                  <p>Pulsa las prendas de la izquierda para ir montando tu look de baile.</p>
                </div>

                <template v-else>
                  <p class="harmony" :class="{ ready: builderCategoriesCount >= 2 }">
                    <ion-icon
                      :icon="builderCategoriesCount >= 2 ? checkmarkCircle : informationCircleOutline"
                      aria-hidden="true"
                    />
                    <span v-if="builderCategoriesCount >= 2">
                      Look equilibrado ({{ builderCategoriesCount }} categorías combinadas)
                    </span>
                    <span v-else>Añade otra categoría (calzado o accesorio) para completar el look</span>
                  </p>

                  <ul class="board-list">
                    <li v-for="entry in builderResolved" :key="entry.product.id" class="board-item">
                      <img :src="entry.product.image" :alt="entry.product.name" />
                      <div class="bi-info">
                        <strong>{{ entry.product.name }}</strong>
                        <span>{{ formatPrice(entry.product.price) }}</span>
                      </div>
                      <select
                        v-if="entry.product.sizes.length > 1"
                        v-model="entry.size"
                        class="mini-size"
                        :aria-label="`Talla para ${entry.product.name}`"
                      >
                        <option v-for="size in entry.product.sizes" :key="size" :value="size">{{ size }}</option>
                      </select>
                      <button
                        type="button"
                        class="bi-remove"
                        :aria-label="`Quitar ${entry.product.name}`"
                        @click="removeBuilderItem(entry.product.id)"
                      >
                        <ion-icon :icon="closeOutline" aria-hidden="true" />
                      </button>
                    </li>
                  </ul>

                  <div class="k-summary-row">
                    <span>Prendas</span>
                    <span>{{ builderItems.length }}</span>
                  </div>
                  <div class="k-summary-row">
                    <span>Envío</span>
                    <span :class="{ 'k-free': !builderShipping }">
                      {{ builderShipping ? formatPrice(builderShipping) : 'Gratis' }}
                    </span>
                  </div>
                  <div class="k-summary-row total">
                    <span>Total look</span>
                    <span>{{ formatPrice(builderGrandTotal) }}</span>
                  </div>

                  <label class="look-name">
                    <span>Nombre de tu colección</span>
                    <input
                      v-model="outfitName"
                      type="text"
                      maxlength="40"
                      :placeholder="`Mi look de ${activeStyle.name}`"
                    />
                  </label>

                  <div class="board-actions">
                    <button type="button" class="k-btn k-btn-block" @click="addBuilderToCart">
                      <ion-icon :icon="bagAddOutline" aria-hidden="true" />
                      Añadir todo al carrito
                    </button>
                    <button type="button" class="k-btn-ghost k-btn-block" @click="saveCustomOutfit">
                      <ion-icon :icon="bookmarkOutline" aria-hidden="true" />
                      Guardar colección
                    </button>
                  </div>
                </template>
              </aside>
            </div>
          </div>
        </section>

        <!-- Colecciones guardadas -->
        <section v-if="outfitsStore.outfits.length" class="band" aria-labelledby="saved-title">
          <div class="inner">
            <header class="section-head">
              <div>
                <p class="section-kicker">Tu armario</p>
                <h2 id="saved-title" class="section-title">
                  Mis colecciones guardadas ({{ outfitsStore.outfits.length }})
                </h2>
              </div>
            </header>

            <ul class="saved-grid">
              <li v-for="saved in outfitsStore.outfits" :key="saved.id" class="saved-card k-card">
                <div class="saved-thumbs">
                  <img
                    v-for="p in resolveProducts(saved.items.map((i) => i.productId)).slice(0, 4)"
                    :key="p.id"
                    :src="p.image"
                    :alt="p.name"
                    loading="lazy"
                  />
                </div>
                <div class="saved-body">
                  <div class="saved-meta">
                    <span class="gender-badge" :class="saved.gender">
                      {{ saved.gender === 'mujer' ? 'Mujer' : 'Hombre' }}
                    </span>
                    <span class="saved-style">{{ getDanceStyle(saved.styleId).name }}</span>
                  </div>
                  <h3>{{ saved.name }}</h3>
                  <p class="saved-total">
                    {{ saved.items.length }} {{ saved.items.length === 1 ? 'prenda' : 'prendas' }} ·
                    <strong>{{ formatPrice(outfitTotal(saved.items.map((i) => i.productId))) }}</strong>
                  </p>
                  <div class="saved-actions">
                    <button type="button" class="k-btn" @click="addSavedToCart(saved)">Añadir al carrito</button>
                    <button type="button" class="k-btn-ghost" @click="loadSavedIntoBuilder(saved)">Editar</button>
                    <button
                      type="button"
                      class="icon-del"
                      :aria-label="`Eliminar ${saved.name}`"
                      @click="deleteSaved(saved)"
                    >
                      <ion-icon :icon="trashOutline" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </section>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonContent, IonIcon, IonPage, toastController } from '@ionic/vue';
import {
  bagAddOutline,
  bookmarkOutline,
  checkmark,
  checkmarkCircle,
  closeOutline,
  colorWandOutline,
  informationCircleOutline,
  shirtOutline,
  trashOutline,
} from 'ionicons/icons';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import PageShell from '@/layouts/PageShell.vue';
import {
  CURATED_OUTFITS,
  DANCE_STYLES,
  getDanceStyle,
  type CuratedOutfit,
  type DanceStyleId,
  type GenderFilter,
  type LookGender,
} from '@/data/danceStyles';
import { products } from '@/data/products';
import type { Product } from '@/types';
import { useCartStore } from '@/stores/cart';
import { useOutfitsStore, type SavedOutfit, type SavedOutfitItem } from '@/stores/outfits';
import { formatPrice } from '@/utils/format';
import { FREE_SHIPPING_THRESHOLD, roundMoney, shippingFor } from '@/utils/pricing';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const outfitsStore = useOutfitsStore();

const validStyleIds = new Set<DanceStyleId>(DANCE_STYLES.map((s) => s.id));
const styleFromQuery = (): DanceStyleId => {
  const s = route.query.style;
  return typeof s === 'string' && validStyleIds.has(s as DanceStyleId) ? (s as DanceStyleId) : 'salon';
};
const genderFromQuery = (): GenderFilter => {
  const g = route.query.gender;
  return g === 'mujer' || g === 'hombre' ? g : 'todos';
};

const selectedStyleId = ref<DanceStyleId>(styleFromQuery());
const genderFilter = ref<GenderFilter>(genderFromQuery());
const builderGender = ref<LookGender>(genderFilter.value === 'hombre' ? 'hombre' : 'mujer');

watch(
  () => [route.query.style, route.query.gender],
  () => {
    if (route.path !== '/styles') return;
    selectedStyleId.value = styleFromQuery();
    genderFilter.value = genderFromQuery();
  },
);

const genderOptions: { value: GenderFilter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'mujer', label: 'Mujer' },
  { value: 'hombre', label: 'Hombre' },
];

const selectStyle = (id: DanceStyleId) => {
  selectedStyleId.value = id;
  router.replace({
    path: '/styles',
    query: { style: id, ...(genderFilter.value === 'todos' ? {} : { gender: genderFilter.value }) },
  });
};

const selectGender = (g: GenderFilter) => {
  genderFilter.value = g;
  if (g !== 'todos') builderGender.value = g;
  router.replace({
    path: '/styles',
    query: { style: selectedStyleId.value, ...(g === 'todos' ? {} : { gender: g }) },
  });
};

const activeStyle = computed(() => getDanceStyle(selectedStyleId.value));
const visibleOutfits = computed(() =>
  CURATED_OUTFITS.filter(
    (o) => o.styleId === selectedStyleId.value && (genderFilter.value === 'todos' || o.gender === genderFilter.value),
  ),
);

const resolveProducts = (ids: number[]): Product[] =>
  ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));

const outfitTotal = (ids: number[]) => roundMoney(resolveProducts(ids).reduce((sum, p) => sum + p.price, 0));

const defaultSizeFor = (product: Product): string => {
  if (product.sizes.length === 1) return product.sizes[0];
  if (product.sizes.includes('M')) return 'M';
  if (product.sizes.includes('40')) return '40';
  return product.sizes[0];
};

// Tallas seleccionadas en cada look sugerido
const curatedSizes = reactive<Record<string, string>>({});
const getSize = (outfitId: string, product: Product) =>
  curatedSizes[`${outfitId}:${product.id}`] ?? defaultSizeFor(product);
const setSize = (outfitId: string, productId: number, size: string) => {
  curatedSizes[`${outfitId}:${productId}`] = size;
};

const showToast = async (message: string, withCart = false) => {
  const toast = await toastController.create({
    message,
    duration: 3000,
    cssClass: 'kinisi-toast',
    buttons: withCart
      ? [
          {
            text: 'Ver carrito',
            handler: () => {
              void router.push('/cart');
            },
          },
        ]
      : undefined,
  });
  await toast.present();
};

const addCuratedOutfitToCart = async (outfit: CuratedOutfit) => {
  const list = resolveProducts(outfit.productIds);
  list.forEach((product) => {
    cart.addItem({ ...product, quantity: 1, selectedSize: getSize(outfit.id, product) });
  });
  await showToast(`Look «${outfit.name}» (${list.length} prendas) añadido al carrito`, true);
};

// ---------- Combinador interactivo ----------
const combinerRef = ref<HTMLElement | null>(null);
const scrollToCombiner = () => combinerRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const builderCategories = [
  'Todas',
  'Vestidos',
  'Camisas',
  'Jersey',
  'Pantalones',
  'Zapatos',
  'Sombreros',
  'Accesorios',
];
const builderCategory = ref('Todas');
const onlyRecommended = ref(false);
const outfitName = ref('');
const builderItems = reactive<SavedOutfitItem[]>([]);

const recommendedSet = computed(() => new Set(activeStyle.value.recommended[builderGender.value]));
const isRecommended = (productId: number) => recommendedSet.value.has(productId);
const isInBuilder = (productId: number) => builderItems.some((i) => i.productId === productId);

const builderCatalog = computed(() => {
  const list = products.filter((p) => {
    if (builderCategory.value !== 'Todas' && p.category !== builderCategory.value) return false;
    if (onlyRecommended.value && !recommendedSet.value.has(p.id)) return false;
    return true;
  });
  // Muestra primero las prendas recomendadas para el estilo y género actuales
  return [...list].sort((a, b) => Number(isRecommended(b.id)) - Number(isRecommended(a.id)));
});

const builderResolved = computed(() =>
  builderItems
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product
        ? {
            entry,
            product,
            get size() {
              return entry.size;
            },
            set size(v: string) {
              entry.size = v;
            },
          }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x)),
);

const builderCategoriesCount = computed(() => new Set(builderResolved.value.map((x) => x.product.category)).size);
const builderSubtotal = computed(() => roundMoney(builderResolved.value.reduce((sum, x) => sum + x.product.price, 0)));
const builderShipping = computed(() => shippingFor(builderSubtotal.value));
const builderGrandTotal = computed(() => roundMoney(builderSubtotal.value + builderShipping.value));

const toggleBuilderItem = (product: Product) => {
  const idx = builderItems.findIndex((i) => i.productId === product.id);
  if (idx >= 0) builderItems.splice(idx, 1);
  else builderItems.push({ productId: product.id, size: defaultSizeFor(product) });
};

const removeBuilderItem = (productId: number) => {
  const idx = builderItems.findIndex((i) => i.productId === productId);
  if (idx >= 0) builderItems.splice(idx, 1);
};

const clearBuilder = () => {
  builderItems.splice(0, builderItems.length);
  outfitName.value = '';
};

const customizeOutfit = (outfit: CuratedOutfit) => {
  selectedStyleId.value = outfit.styleId;
  builderGender.value = outfit.gender;
  builderItems.splice(0, builderItems.length);
  resolveProducts(outfit.productIds).forEach((p) => {
    builderItems.push({ productId: p.id, size: getSize(outfit.id, p) });
  });
  outfitName.value = `${outfit.name} (personalizado)`;
  scrollToCombiner();
};

const addBuilderToCart = async () => {
  if (!builderResolved.value.length) return;
  builderResolved.value.forEach(({ product, entry }) => {
    cart.addItem({ ...product, quantity: 1, selectedSize: entry.size });
  });
  await showToast(`Tu combinación (${builderResolved.value.length} prendas) se añadió al carrito`, true);
};

const saveCustomOutfit = async () => {
  if (!builderItems.length) return;
  const name = outfitName.value.trim() || `Mi look de ${activeStyle.value.name}`;
  outfitsStore.saveOutfit({
    name,
    styleId: selectedStyleId.value,
    gender: builderGender.value,
    items: builderItems.map((i) => ({ ...i })),
  });
  outfitName.value = '';
  await showToast(`Colección «${name}» guardada`);
};

const addSavedToCart = async (saved: SavedOutfit) => {
  let added = 0;
  saved.items.forEach((entry) => {
    const product = products.find((p) => p.id === entry.productId);
    if (!product) return;
    cart.addItem({ ...product, quantity: 1, selectedSize: entry.size });
    added += 1;
  });
  if (added) await showToast(`Colección «${saved.name}» añadida al carrito`, true);
};

const loadSavedIntoBuilder = (saved: SavedOutfit) => {
  selectedStyleId.value = saved.styleId;
  builderGender.value = saved.gender;
  builderItems.splice(0, builderItems.length, ...saved.items.map((i) => ({ ...i })));
  outfitName.value = saved.name;
  scrollToCombiner();
};

const deleteSaved = async (saved: SavedOutfit) => {
  outfitsStore.removeOutfit(saved.id);
  await showToast(`Colección «${saved.name}» eliminada`);
};
</script>

<style scoped>
.styles-page {
  --k-orchid: #c75aef;
  --k-surface-alt: #f2edfb;
  --k-chip: #f1ecfb;
}

:root.ion-palette-dark .styles-page {
  --k-surface-alt: #180b2a;
  --k-chip: #281640;
}

/* ---------- Hero ---------- */
.styles-hero {
  background: #2a0d45;
  background-image: var(--k-hero);
  color: #fff;
  padding: 4rem 1.5rem 3.5rem;
}

.hero-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.eyebrow,
.section-kicker {
  margin: 0 0 0.65rem;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.eyebrow {
  color: #e4c8ff;
}

.section-kicker {
  color: var(--k-accent);
}

.hero-title {
  margin: 0 0 1rem;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  font-weight: 500;
  line-height: 1.08;
}

.hero-title em {
  font-style: italic;
  color: #e4c8ff;
}

.hero-text {
  max-width: 38rem;
  margin: 0;
  color: rgba(255, 255, 255, 0.86);
  font-size: 1.08rem;
  line-height: 1.6;
}

/* ---------- Bandas ---------- */
.band {
  padding: 3.25rem 1.5rem;
  background: var(--k-surface);
}

.band-alt {
  background: var(--k-surface-alt);
}

.selector-band {
  padding-top: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--k-border);
}

.inner {
  max-width: 1200px;
  margin: 0 auto;
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
}

.section-title {
  margin: 0;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 500;
}

/* ---------- Pills de estilo ---------- */
.style-pills {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.75rem;
}

.style-pill {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem;
  border: 1.5px solid var(--k-border);
  border-radius: 16px;
  background: var(--k-card);
  color: var(--k-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.style-pill:hover {
  border-color: var(--k-accent);
  transform: translateY(-2px);
}

.style-pill.active {
  border-color: var(--k-accent);
  background: var(--k-accent-soft);
  box-shadow: 0 10px 24px -14px rgba(90, 36, 209, 0.65);
}

.pill-thumb {
  width: 48px;
  height: 58px;
  flex-shrink: 0;
  border-radius: 10px;
  object-fit: cover;
}

.pill-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 0.15rem;
}

.pill-copy strong {
  font-size: 0.9rem;
  line-height: 1.2;
}

.pill-copy span {
  font-size: 0.72rem;
  line-height: 1.25;
  color: var(--k-muted);
}

.style-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.5rem;
}

.summary-copy h2 {
  margin: 0 0 0.25rem;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-size: 1.5rem;
  font-weight: 500;
}

.summary-copy p {
  margin: 0;
  max-width: 42rem;
  color: var(--k-muted);
}

/* ---------- Selector género ---------- */
.gender-switch {
  display: inline-flex;
  padding: 4px;
  border: 1px solid var(--k-border);
  border-radius: 999px;
  background: var(--k-card);
}

.gender-switch button {
  padding: 0.5rem 1.15rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--k-muted);
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.gender-switch button.active {
  background: var(--k-accent);
  color: #fff;
}

:root.ion-palette-dark .gender-switch button.active {
  color: #12061f;
}

/* ---------- Looks sugeridos ---------- */
.outfits-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 1.25rem;
}

.outfit-card {
  display: flex;
  flex-direction: column;
  padding: 1.35rem;
  gap: 1rem;
}

.outfit-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.outfit-head h3 {
  margin: 0.35rem 0 0;
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-size: 1.35rem;
  font-weight: 500;
}

.gender-badge {
  display: inline-flex;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.gender-badge.mujer {
  background: rgba(199, 90, 239, 0.16);
  color: #8f29a9;
}

.gender-badge.hombre {
  background: rgba(90, 36, 209, 0.14);
  color: #5a24d1;
}

:root.ion-palette-dark .gender-badge.mujer {
  color: #f0a5ff;
}

:root.ion-palette-dark .gender-badge.hombre {
  color: #c7a8ff;
}

.outfit-price {
  text-align: right;
}

.outfit-price strong {
  display: block;
  font-size: 1.2rem;
  color: var(--k-accent);
}

.ship-pill {
  display: inline-block;
  margin-top: 0.2rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--k-success-soft);
  color: var(--k-success);
  font-size: 0.72rem;
  font-weight: 700;
}

.outfit-tip {
  margin: 0;
  color: var(--k-muted);
  font-size: 0.92rem;
  line-height: 1.5;
}

.outfit-items {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.outfit-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.45rem;
  border: 1px solid var(--k-border);
  border-radius: 12px;
  background: var(--k-chip);
}

.oi-link {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
  color: var(--k-text);
  text-decoration: none;
}

.oi-link img {
  width: 48px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 8px;
  object-fit: cover;
}

.oi-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 0.88rem;
}

.oi-info strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.oi-info span {
  color: var(--k-muted);
  font-size: 0.8rem;
}

.mini-size {
  height: 32px;
  line-height: 30px;
  padding: 0 0.5rem;
  border: 1px solid var(--k-border);
  border-radius: 8px;
  background: var(--k-card);
  color: var(--k-text);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.mini-size.static {
  display: inline-flex;
  align-items: center;
  color: var(--k-muted);
  cursor: default;
}

.outfit-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: auto;
  padding-top: 0.4rem;
}

.outfit-actions .k-btn {
  flex: 1;
  min-height: 44px;
  font-size: 0.9rem;
}

/* ---------- Combinador ---------- */
.combiner-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 1.5rem;
  align-items: start;
}

.picker-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.cat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.chip {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--k-border);
  border-radius: 999px;
  background: var(--k-card);
  color: var(--k-text);
  font: inherit;
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
}

.chip.active {
  background: var(--k-accent);
  border-color: var(--k-accent);
  color: #fff;
}

:root.ion-palette-dark .chip.active {
  color: #12061f;
}

.rec-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.rec-toggle input {
  accent-color: var(--k-accent);
}

.picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.9rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pick-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  border: 2px solid var(--k-border);
  border-radius: 14px;
  background: var(--k-card);
  color: var(--k-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease;
}

.pick-card:hover {
  border-color: var(--k-accent);
  transform: translateY(-2px);
}

.pick-card.selected {
  border-color: var(--k-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--k-accent) 25%, transparent);
}

.pick-media {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--k-chip);
}

.pick-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.rec-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(18, 6, 31, 0.78);
  color: #f0d7ff;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.check-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--k-accent);
  color: #fff;
  font-size: 1rem;
}

.pick-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.6rem 0.7rem 0.75rem;
}

.pick-cat {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--k-muted);
}

.pick-name {
  font-size: 0.88rem;
  line-height: 1.25;
}

.pick-price {
  color: var(--k-accent);
  font-size: 0.86rem;
  font-weight: 700;
}

.empty-picker {
  padding: 2.5rem 1rem;
  text-align: center;
  color: var(--k-muted);
}

/* ---------- Panel resumen del look ---------- */
.board {
  position: sticky;
  top: 1rem;
  padding: 1.35rem;
}

.board-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.board-head .k-section-title {
  margin-bottom: 0.15rem;
}

.board-meta {
  margin: 0;
  font-size: 0.82rem;
  color: var(--k-muted);
}

.clear-btn {
  border: 0;
  background: none;
  color: var(--k-muted);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.clear-btn:hover {
  color: var(--ion-color-danger);
}

.board-empty {
  padding: 2rem 0.5rem;
  text-align: center;
  color: var(--k-muted);
}

.board-empty ion-icon {
  font-size: 2.5rem;
  color: var(--k-accent);
}

.board-empty p {
  margin: 0.5rem 0 0;
  font-size: 0.9rem;
}

.harmony {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin: 0 0 0.9rem;
  padding: 0.65rem 0.8rem;
  border-radius: 10px;
  background: var(--k-accent-soft);
  color: var(--k-text);
  font-size: 0.82rem;
  line-height: 1.35;
}

.harmony.ready {
  background: var(--k-success-soft);
  color: var(--k-success);
  font-weight: 600;
}

.harmony ion-icon {
  flex-shrink: 0;
  font-size: 1.05rem;
  margin-top: 1px;
}

.board-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  max-height: 290px;
  margin: 0 0 1rem;
  padding: 0 0 1rem;
  overflow-y: auto;
  border-bottom: 1px solid var(--k-border);
  list-style: none;
}

.board-item {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.board-item img {
  width: 44px;
  height: 54px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.bi-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  font-size: 0.84rem;
}

.bi-info strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bi-info span {
  color: var(--k-muted);
  font-size: 0.78rem;
}

.bi-remove {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--k-muted);
  cursor: pointer;
}

.bi-remove:hover {
  background: var(--k-chip);
  color: var(--ion-color-danger);
}

.look-name {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin: 1rem 0;
  font-size: 0.82rem;
  font-weight: 600;
}

.look-name input {
  height: 40px;
  padding: 0 0.8rem;
  border: 1px solid var(--k-border);
  border-radius: 10px;
  background: transparent;
  color: var(--k-text);
  font: inherit;
  font-weight: 400;
}

.look-name input:focus {
  outline: 2px solid var(--k-accent);
  outline-offset: 0;
}

.board-actions {
  display: grid;
  gap: 0.6rem;
}

/* ---------- Colecciones guardadas ---------- */
.saved-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.saved-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.saved-thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2px;
  height: 120px;
  background: var(--k-chip);
}

.saved-thumbs img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.saved-body {
  padding: 1rem 1.15rem 1.15rem;
}

.saved-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.saved-style {
  font-size: 0.78rem;
  color: var(--k-muted);
}

.saved-body h3 {
  margin: 0 0 0.25rem;
  font-size: 1.05rem;
}

.saved-total {
  margin: 0 0 0.9rem;
  color: var(--k-muted);
  font-size: 0.88rem;
}

.saved-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.saved-actions .k-btn {
  flex: 1;
  min-height: 40px;
  padding: 0 0.9rem;
  font-size: 0.85rem;
}

.saved-actions .k-btn-ghost {
  min-height: 40px;
  padding: 0 0.9rem;
  font-size: 0.85rem;
}

.icon-del {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--k-border);
  border-radius: 50%;
  background: transparent;
  color: var(--k-muted);
  cursor: pointer;
}

.icon-del:hover {
  color: var(--ion-color-danger);
  border-color: var(--ion-color-danger);
}

@media (max-width: 1024px) {
  .style-pills {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .combiner-layout {
    grid-template-columns: 1fr;
  }

  .board {
    position: static;
  }
}

@media (max-width: 640px) {
  .style-pills {
    grid-template-columns: 1fr;
  }

  .outfits-grid {
    grid-template-columns: 1fr;
  }
}
</style>
