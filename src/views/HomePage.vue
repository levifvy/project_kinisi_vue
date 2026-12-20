<template>
  <ion-page>
    <AppHeader />
    <ion-content class="home">
      <PageShell>
        <!-- Portada: deja claro desde el primer vistazo que es ropa para bailar -->
        <section class="hero">
          <div class="hero-media" aria-hidden="true">
            <video
              ref="heroVideoRef"
              autoplay
              muted
              loop
              playsinline
              preload="auto"
              poster="/assets/hero-poster.jpg"
              class="hero-video"
              @play="isHeroPlaying = true"
              @pause="isHeroPlaying = false"
            >
              <source src="/assets/hero-video-optimized.mp4" type="video/mp4" />
              <source src="/assets/hero-video.webm" type="video/webm" />
            </video>
          </div>
          <div class="hero-shade"></div>
          <button
            type="button"
            class="hero-toggle"
            :aria-label="isHeroPlaying ? 'Pausar vídeo de portada' : 'Reproducir vídeo de portada'"
            :aria-pressed="!isHeroPlaying"
            @click="toggleHeroVideo"
          >
            <ion-icon :icon="isHeroPlaying ? pauseOutline : playOutline" aria-hidden="true" />
          </button>

          <div class="hero-inner">
            <p class="eyebrow">Ropa y calzado para bailarines</p>
            <h1 class="hero-title">Viste tu <em>movimiento</em>.</h1>
            <p class="hero-text">
              Prendas que se mueven contigo en la pista, el ensayo y el escenario. De la salsa al tango, del salón al
              estudio urbano, en nuestra paleta violeta de noche.
            </p>
            <div class="hero-actions">
              <ion-button shape="round" class="btn-primary" @click="goToCatalog()">
                Comprar la colección
                <ion-icon slot="end" :icon="arrowForward" />
              </ion-button>
              <ion-button shape="round" fill="outline" class="btn-ghost" @click="scrollToStyles">
                Elegir por estilo
              </ion-button>
            </div>
            <ul class="hero-perks">
              <li><ion-icon :icon="cubeOutline" /> Envío 24-48 h</li>
              <li><ion-icon :icon="swapHorizontalOutline" /> Cambio de talla gratis</li>
              <li><ion-icon :icon="sparklesOutline" /> Tejidos con elasticidad</li>
            </ul>
          </div>
        </section>

        <!-- Cinta con los estilos de baile -->
        <div class="styles-ribbon" aria-label="Estilos de baile">
          <div class="ribbon-track">
            <span v-for="(style, i) in ribbonStyles" :key="i">{{ style }}</span>
          </div>
        </div>

        <!-- Comprar por estilo de baile -->
        <section ref="stylesSection" class="section">
          <header class="section-head">
            <p class="section-kicker">Encuentra tu look</p>
            <h2 class="section-title">Compra por estilo de baile</h2>
            <p class="section-lead">
              Cada baile pide algo distinto: caída, brillo, libertad o agarre. Empieza por el tuyo.
            </p>
          </header>

          <div class="styles-grid">
            <button
              v-for="style in danceStyles"
              :key="style.name"
              type="button"
              class="style-card"
              @click="goToCatalog(style.category)"
            >
              <img :src="style.image" :alt="style.name" loading="lazy" />
              <div class="style-info">
                <span class="style-tag">{{ style.tag }}</span>
                <h3>{{ style.name }}</h3>
                <p>{{ style.description }}</p>
                <span class="style-link">{{ style.linkLabel }} <ion-icon :icon="arrowForward" /></span>
              </div>
            </button>
          </div>

          <div class="center">
            <ion-button shape="round" fill="outline" class="btn-outline" @click="router.push('/styles')">
              Probar el combinador por estilo
              <ion-icon slot="end" :icon="arrowForward" />
            </ion-button>
          </div>
        </section>

        <!-- Los más elegidos -->
        <section class="section section-alt">
          <header class="section-head">
            <p class="section-kicker">Listos para la pista</p>
            <h2 class="section-title">Los favoritos de nuestros bailarines</h2>
          </header>

          <div class="products-grid">
            <article
              v-for="product in bestSellers"
              :key="product.id"
              class="product-card"
              role="link"
              tabindex="0"
              :aria-label="`${product.name}, ${formatPrice(product.price)}`"
              @click="goToProduct(product.id)"
              @keydown.enter.prevent="goToProduct(product.id)"
              @keydown.space.prevent="goToProduct(product.id)"
            >
              <div class="product-media">
                <img :src="product.image" :alt="product.name" loading="lazy" />
              </div>
              <div class="product-body">
                <span class="product-category">{{ product.category }}</span>
                <h3 class="product-name">{{ product.name }}</h3>
                <span class="product-price">{{ formatPrice(product.price) }}</span>
              </div>
            </article>
          </div>

          <div class="center">
            <ion-button shape="round" fill="outline" class="btn-outline" @click="goToCatalog()">
              Ver todo el catálogo
              <ion-icon slot="end" :icon="arrowForward" />
            </ion-button>
          </div>
        </section>

        <!-- Por qué Κίνηση -->
        <section class="section">
          <header class="section-head">
            <p class="section-kicker">Por qué Κίνηση</p>
            <h2 class="section-title">Pensado para bailar, no solo para posar</h2>
          </header>

          <div class="values-grid">
            <div v-for="value in values" :key="value.title" class="value-card">
              <div class="value-icon"><ion-icon :icon="value.icon" /></div>
              <h3>{{ value.title }}</h3>
              <p>{{ value.text }}</p>
            </div>
          </div>
        </section>

        <!-- Cierre de marca -->
        <section class="manifesto">
          <p class="manifesto-word" aria-hidden="true">Κίνηση</p>
          <blockquote>
            «Κίνηση» significa <em>movimiento</em> en griego. Por eso cada prenda nace para acompañar un paso.
          </blockquote>
          <ion-button shape="round" class="btn-primary" @click="goToCatalog()">
            Encuentra tu próxima prenda de baile
          </ion-button>
        </section>
      </PageShell>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import PageShell from '@/layouts/PageShell.vue';
import { onMounted, ref } from 'vue';
import { IonPage, IonContent, IonButton, IonIcon, onIonViewDidEnter, onIonViewWillLeave } from '@ionic/vue';
import { useRouter } from 'vue-router';
import {
  arrowForward,
  cubeOutline,
  swapHorizontalOutline,
  sparklesOutline,
  bodyOutline,
  footstepsOutline,
  colorPaletteOutline,
  refreshOutline,
  playOutline,
  pauseOutline,
} from 'ionicons/icons';
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { products } from '@/data/products';

const router = useRouter();
const stylesSection = ref<HTMLElement | null>(null);
const heroVideoRef = ref<HTMLVideoElement | null>(null);
const isHeroPlaying = ref(true);

const startHeroPlayback = async () => {
  const video = heroVideoRef.value;
  if (!video) return;
  video.muted = true;
  video.playsInline = true;
  try {
    await video.play();
    isHeroPlaying.value = true;
  } catch {
    isHeroPlaying.value = false;
  }
};

const pauseHeroPlayback = () => {
  heroVideoRef.value?.pause();
  isHeroPlaying.value = false;
};

const toggleHeroVideo = () => {
  if (isHeroPlaying.value) pauseHeroPlayback();
  else void startHeroPlayback();
};

onMounted(() => {
  void startHeroPlayback();
});

onIonViewDidEnter(() => {
  void startHeroPlayback();
});

onIonViewWillLeave(() => {
  pauseHeroPlayback();
});

const goToCatalog = (category?: string) =>
  router.push(category ? { path: '/catalog', query: { category } } : '/catalog');
const goToProduct = (id: number) => router.push({ name: 'ProductDetail', params: { id: String(id) } });
const scrollToStyles = () => stylesSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const priceFormatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const formatPrice = (price: number) => priceFormatter.format(price);

const baseStyles = ['Salsa', 'Bachata', 'Tango', 'Flamenco', 'Contemporáneo', 'Urbano', 'Swing', 'Bailes de salón'];
// Se repite para que la cinta se desplace sin cortes
const ribbonStyles = [...baseStyles, ...baseStyles];

// Cada estilo apunta a una categoría real del catálogo
const danceStyles = [
  {
    name: 'Salón y gala',
    tag: 'Vals · Tango · Competición',
    description: 'Vestidos con vuelo y caída para giros que se ven desde la última fila.',
    image: '/vestido_violeta.jpg',
    category: 'Vestidos',
    linkLabel: 'Ver vestidos',
  },
  {
    name: 'Latino',
    tag: 'Salsa · Bachata · Kizomba',
    description: 'Camisas satinadas y cortes ligeros que respiran en cada vuelta.',
    image: '/camisa_violeta_hombre.jpg',
    category: 'Camisas',
    linkLabel: 'Ver camisas',
  },
  {
    name: 'Urbano',
    tag: 'Hip-hop · Commercial · Breaking',
    description: 'Capas cómodas y holgadas para ensayar y salir del estudio igual de bien.',
    image: '/jersey_capucha.jpg',
    category: 'Jersey',
    linkLabel: 'Ver jerseys',
  },
  {
    name: 'Swing y escenario',
    tag: 'Lindy hop · Charlestón · Show',
    description: 'Sombreros y accesorios con brillo para rematar cualquier coreografía.',
    image: '/sombrero_brillo_mujer.jpg',
    category: 'Sombreros',
    linkLabel: 'Ver sombreros',
  },
];

const bestSellerIds = [1, 4, 22, 19];
const bestSellers = bestSellerIds
  .map((id) => products.find((p) => p.id === id))
  .filter((p): p is NonNullable<typeof p> => Boolean(p));

const values = [
  {
    icon: bodyOutline,
    title: 'Libertad de movimiento',
    text: 'Patrones y tejidos que estiran contigo en giros, saltos y extensiones.',
  },
  {
    icon: footstepsOutline,
    title: 'De la clase al escenario',
    text: 'Prendas para ensayar a diario y piezas especiales para tu actuación.',
  },
  {
    icon: colorPaletteOutline,
    title: 'Nuestra paleta violeta',
    text: 'Tonos violeta oscuro que combinan entre sí y destacan bajo los focos.',
  },
  {
    icon: refreshOutline,
    title: 'Cambios sin coste',
    text: '¿No era tu talla? Te la cambiamos gratis para que no pierdas ni un ensayo.',
  },
];
</script>

<style scoped>
/* Paleta de la portada: violeta oscuro como color principal */
.home {
  --k-night: #12061f;
  --k-plum: #2a0d45;
  --k-violet: #4b1a7a;
  --k-orchid: #c75aef;
  --k-lilac: #d9d4ff;

  --k-surface: #ffffff;
  --k-surface-alt: #f5f1ff;
  --k-card: #ffffff;
  --k-text: #1f1430;
  --k-muted: #5d5470;
  --k-accent: #5a24d1;
  --k-border: rgba(75, 26, 122, 0.12);

  --background: var(--k-surface);
  color: var(--k-text);
}

:root.ion-palette-dark .home {
  --k-surface: #140a20;
  --k-surface-alt: #1c0f2d;
  --k-card: #251438;
  --k-text: #f3eefc;
  --k-muted: #b7abcb;
  --k-accent: #c7a8ff;
  --k-border: rgba(199, 168, 255, 0.14);
}

/* ---------- Portada ---------- */
.hero {
  position: relative;
  height: clamp(560px, 84vh, 760px);
  display: flex;
  align-items: center;
  overflow: hidden;
  background: var(--k-night);
  color: #fff;
}

.hero-media {
  position: absolute;
  top: 0;
  bottom: 0;
  right: max(0px, calc((100% - 1340px) / 2));
  height: 100%;
  aspect-ratio: 4 / 5;
  pointer-events: none;
}

.hero-media::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      90deg,
      var(--k-night) 0%,
      rgba(18, 6, 31, 0.35) 7%,
      transparent 16%,
      transparent 88%,
      rgba(18, 6, 31, 0.4) 95%,
      var(--k-night) 100%
    ),
    linear-gradient(180deg, rgba(18, 6, 31, 0.18) 0%, transparent 10%, transparent 84%, var(--k-night) 100%);
}

.hero-video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  object-position: center top;
  filter: saturate(0.9);
}

.hero-shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(18, 6, 31, 0.96) 0%,
    rgba(18, 6, 31, 0.88) 38%,
    rgba(18, 6, 31, 0.18) 53%,
    transparent 63%
  );
}

.hero-toggle {
  position: absolute;
  bottom: 1.25rem;
  right: 1.25rem;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  background: rgba(18, 6, 31, 0.65);
  color: #fff;
  font-size: 1.15rem;
  cursor: pointer;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition:
    background 0.15s ease,
    transform 0.15s ease;
}

.hero-toggle:hover {
  background: rgba(90, 36, 209, 0.85);
  transform: scale(1.06);
}

.hero-toggle:focus-visible {
  outline: 2px solid var(--k-orchid);
  outline-offset: 2px;
}

.hero-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 5rem 2rem;
}

.eyebrow,
.section-kicker {
  text-transform: uppercase;
  letter-spacing: 0.22em;
  font-size: 0.78rem;
  font-weight: 600;
  margin: 0 0 1rem;
}

.eyebrow {
  color: var(--k-orchid);
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}

.eyebrow::before {
  content: '';
  width: 32px;
  height: 1px;
  background: currentColor;
}

.hero-title {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(2.8rem, 7vw, 5.5rem);
  line-height: 1.02;
  margin: 0 0 1.5rem;
  max-width: 11ch;
}

.hero-title em {
  font-style: italic;
  background: linear-gradient(90deg, #e4c8ff, var(--k-orchid));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-text {
  max-width: 34rem;
  font-size: 1.15rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.82);
  margin: 0 0 2.25rem;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 2.5rem;
}

.btn-primary {
  --background: linear-gradient(135deg, #6b2bd9, #8f29a9);
  --background-hover: linear-gradient(135deg, #7a3de6, #a233bf);
  --color: #fff;
  --box-shadow: 0 10px 30px rgba(143, 41, 169, 0.45);
  --padding-start: 1.75rem;
  --padding-end: 1.5rem;
  height: 52px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: none;
  font-size: 1rem;
}

.btn-ghost {
  --border-color: rgba(255, 255, 255, 0.55);
  --color: #fff;
  --background-hover: rgba(255, 255, 255, 0.1);
  --padding-start: 1.75rem;
  --padding-end: 1.75rem;
  height: 52px;
  font-weight: 600;
  text-transform: none;
  font-size: 1rem;
}

.hero-perks {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.75rem;
  margin: 0;
  padding: 1.5rem 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  max-width: 40rem;
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.8);
}

.hero-perks li {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.hero-perks ion-icon {
  color: var(--k-orchid);
  font-size: 1.1rem;
}

/* ---------- Cinta de estilos ---------- */
.styles-ribbon {
  background: var(--k-violet);
  color: #fff;
  overflow: hidden;
  padding: 0.95rem 0;
  border-block: 1px solid rgba(255, 255, 255, 0.08);
}

.ribbon-track {
  display: flex;
  width: max-content;
  animation: ribbon 40s linear infinite;
}

.ribbon-track span {
  font-family: 'Playfair Display', Georgia, serif;
  font-style: italic;
  font-size: 1.2rem;
  padding: 0 1.5rem;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 3rem;
}

.ribbon-track span::after {
  content: '✦';
  font-style: normal;
  font-size: 0.75rem;
  color: var(--k-orchid);
}

@keyframes ribbon {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ribbon-track {
    animation: none;
  }
}

/* ---------- Secciones ---------- */
.section {
  padding: 5.5rem 2rem;
  background: var(--k-surface);
}

.section-alt {
  background: var(--k-surface-alt);
}

.section-head {
  max-width: 1200px;
  margin: 0 auto 3rem;
}

.section-kicker {
  color: var(--k-accent);
}

.section-title {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(2rem, 4vw, 2.9rem);
  line-height: 1.15;
  margin: 0;
  color: var(--k-text);
}

.section-lead {
  max-width: 38rem;
  margin: 1rem 0 0;
  font-size: 1.05rem;
  line-height: 1.6;
  color: var(--k-muted);
}

/* ---------- Estilos de baile ---------- */
.styles-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
  max-width: 1200px;
  margin: 0 auto;
}

.style-card {
  position: relative;
  aspect-ratio: 3 / 4.4;
  border: 0;
  padding: 0;
  border-radius: 18px;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  color: #fff;
  background: var(--k-plum);
  font: inherit;
  box-shadow:
    0 0 0 1px var(--k-border),
    0 12px 30px rgba(42, 13, 69, 0.12);
}

.style-card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.style-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(18, 6, 31, 0) 20%, rgba(18, 6, 31, 0.72) 58%, rgba(18, 6, 31, 0.96) 100%);
}

.style-card:hover img,
.style-card:focus-visible img {
  transform: scale(1.06);
}

.style-card:focus-visible {
  outline: 3px solid var(--k-orchid);
  outline-offset: 3px;
}

.style-info {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  padding: 1.5rem;
  text-shadow: 0 1px 6px rgba(18, 6, 31, 0.65);
}

.style-tag {
  display: block;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #e4c8ff;
  margin-bottom: 0.4rem;
}

.style-info h3 {
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 500;
  font-size: 1.6rem;
  margin: 0 0 0.5rem;
}

.style-info p {
  font-size: 0.9rem;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.82);
  margin: 0 0 0.9rem;
}

.style-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.88rem;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.5);
  padding-bottom: 2px;
}

/* ---------- Productos ---------- */
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.product-card {
  background: var(--k-card);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid var(--k-border);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.product-card:hover,
.product-card:focus-visible {
  transform: translateY(-4px);
  box-shadow: 0 18px 40px rgba(42, 13, 69, 0.18);
}

.product-card:focus-visible {
  outline: 3px solid var(--k-accent);
  outline-offset: 3px;
}

.product-media {
  aspect-ratio: 4 / 5;
  background: #fff;
  overflow: hidden;
}

.product-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-body {
  padding: 1rem 1.15rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.product-category {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--k-muted);
}

.product-name {
  font-size: 1.05rem;
  font-weight: 600;
  margin: 0;
  color: var(--k-text);
}

.product-price {
  font-weight: 600;
  color: var(--k-accent);
}

.center {
  text-align: center;
  margin-top: 2.75rem;
}

.btn-outline {
  --border-color: var(--k-accent);
  --color: var(--k-accent);
  --padding-start: 1.75rem;
  --padding-end: 1.5rem;
  height: 48px;
  font-weight: 600;
  text-transform: none;
}

/* ---------- Valores ---------- */
.values-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.value-card {
  padding: 2rem 1.5rem;
  border-radius: 16px;
  background: var(--k-surface-alt);
  border: 1px solid var(--k-border);
}

.value-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--k-violet), #8f29a9);
  color: #fff;
  font-size: 1.5rem;
  margin-bottom: 1.25rem;
}

.value-card h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
  color: var(--k-text);
}

.value-card p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.55;
  color: var(--k-muted);
}

/* ---------- Manifiesto ---------- */
.manifesto {
  position: relative;
  overflow: hidden;
  text-align: center;
  padding: 6rem 2rem;
  color: #fff;
  background:
    radial-gradient(circle at 20% 20%, rgba(199, 90, 239, 0.25), transparent 50%),
    linear-gradient(135deg, var(--k-night), var(--k-plum) 60%, var(--k-violet));
}

.manifesto-word {
  position: absolute;
  inset: 50% auto auto 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(6rem, 22vw, 18rem);
  line-height: 1;
  color: rgba(255, 255, 255, 0.04);
  white-space: nowrap;
  pointer-events: none;
}

.manifesto blockquote {
  position: relative;
  max-width: 44rem;
  margin: 0 auto 2.25rem;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  line-height: 1.4;
}

.manifesto blockquote em {
  color: #e4c8ff;
}

/* ---------- Adaptación a pantallas ---------- */
@media (max-width: 1024px) {
  .styles-grid,
  .products-grid,
  .values-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .hero {
    height: auto;
    min-height: 540px;
  }

  .hero-media {
    inset: 0;
    right: 0;
    width: 100%;
    aspect-ratio: auto;
  }

  .hero-video {
    object-fit: cover;
    object-position: center top;
  }

  .hero-inner {
    padding: 3.5rem 1.25rem 3rem;
  }

  .hero-shade {
    background: linear-gradient(180deg, rgba(18, 6, 31, 0.7) 0%, rgba(42, 13, 69, 0.9) 60%, rgba(18, 6, 31, 0.97) 100%);
  }

  .hero-text {
    font-size: 1rem;
  }

  .hero-actions ion-button {
    flex: 1 1 100%;
  }

  .section {
    padding: 4rem 1.25rem;
  }

  .styles-grid {
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }

  .style-card {
    aspect-ratio: 3 / 4.6;
  }

  .style-info {
    padding: 1rem;
  }

  .style-info h3 {
    font-size: 1.2rem;
  }

  .style-info p,
  .style-tag {
    display: none;
  }

  .products-grid {
    gap: 0.75rem;
  }

  .values-grid {
    grid-template-columns: 1fr;
  }

  .manifesto {
    padding: 4.5rem 1.25rem;
  }
}
</style>
