<template>
  <ion-page>
    <AppHeader />
    <ion-content class="brand">
      <PageShell>
        <!-- Portada de marca: texto a un lado y el vídeo enmarcado al otro -->
        <section class="brand-hero">
          <div class="glow glow-a" aria-hidden="true"></div>
          <div class="glow glow-b" aria-hidden="true"></div>

          <div class="brand-inner">
            <div class="brand-copy">
              <p class="eyebrow">La marca · Colección 2026</p>
              <h1 class="brand-title">Muévete con estilo, <em>vive con pasión</em>.</h1>
              <p class="brand-text">
                Bienvenidos a <strong class="brand-name">Κίνηση</strong>, donde el movimiento encuentra su expresión.
                Diseñamos prendas que se adaptan a tu arte, desde los giros más suaves hasta los breaks más intensos.
              </p>

              <ul class="brand-stats">
                <li>
                  <span class="stat-value">+30%</span>
                  <span class="stat-label">de flexibilidad en el tejido</span>
                </li>
                <li>
                  <span class="stat-value">360°</span>
                  <span class="stat-label">patronaje ergonómico</span>
                </li>
                <li>
                  <span class="stat-value">24-48 h</span>
                  <span class="stat-label">envío a tu estudio</span>
                </li>
              </ul>

              <div class="brand-actions">
                <ion-button shape="round" class="btn-primary" @click="goTo('/catalog')">
                  Explorar la colección
                  <ion-icon slot="end" :icon="arrowForward" />
                </ion-button>
                <ion-button shape="round" fill="outline" class="btn-ghost" @click="goTo('/home')">
                  Volver al inicio
                </ion-button>
              </div>
            </div>

            <div class="brand-visual">
              <!-- figure propio: <figcaption> debe ser hijo directo de un <figure> -->
              <figure class="frame-wrap">
                <div class="frame">
                  <video
                    ref="videoRef"
                    class="frame-video"
                    autoplay
                    muted
                    loop
                    playsinline
                    preload="auto"
                    poster="/assets/presentation-poster.jpg"
                    aria-hidden="true"
                  >
                    <source src="/assets/presentation.mp4" type="video/mp4" />
                    <source src="/assets/presentation.webm" type="video/webm" />
                  </video>
                  <div class="frame-shade" aria-hidden="true"></div>
                  <button
                    type="button"
                    class="frame-toggle"
                    :aria-label="isPlaying ? 'Pausar vídeo' : 'Reproducir vídeo'"
                    :aria-pressed="!isPlaying"
                    @click="toggleVideo"
                  >
                    <ion-icon :icon="isPlaying ? pauseOutline : playOutline" aria-hidden="true" />
                  </button>
                </div>
                <figcaption class="frame-badge">
                  <span class="badge-dot" aria-hidden="true"></span>
                  Nueva colección · Edición París
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <!-- Significado del nombre y pilares de la marca -->
        <section class="brand-story">
          <p class="story-word" aria-hidden="true">Κίνηση</p>
          <div class="story-inner">
            <p class="section-kicker">Nuestra historia</p>
            <h2 class="section-title">«Κίνηση» significa <em>movimiento</em> en griego</h2>
            <p class="section-lead">
              Nacimos en la pista: cada prenda se prueba bailando antes de llegar a tu armario.
            </p>

            <div class="pillars">
              <div v-for="pillar in pillars" :key="pillar.title" class="pillar">
                <div class="pillar-icon"><ion-icon :icon="pillar.icon" /></div>
                <h3>{{ pillar.title }}</h3>
                <p>{{ pillar.text }}</p>
              </div>
            </div>
          </div>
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
import { arrowForward, sparklesOutline, bodyOutline, leafOutline, playOutline, pauseOutline } from 'ionicons/icons';
import AppHeader from '@/layouts/partials/AppHeader.vue';

const router = useRouter();
const goTo = (path: string) => router.push(path);

// Si el sistema pide reducir el movimiento, el vídeo arranca en pausa en el póster
// pero el usuario puede reproducirlo con el botón de la esquina.
const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const videoRef = ref<HTMLVideoElement | null>(null);
const isPlaying = ref(false);

const startPlayback = async () => {
  const video = videoRef.value;
  if (!video) return;
  video.muted = true;
  video.playsInline = true;
  try {
    await video.play();
    isPlaying.value = true;
  } catch {
    isPlaying.value = false;
  }
};

const pausePlayback = () => {
  videoRef.value?.pause();
  isPlaying.value = false;
};

const toggleVideo = () => {
  if (isPlaying.value) pausePlayback();
  else void startPlayback();
};

onMounted(() => {
  if (prefersReducedMotion) pausePlayback();
  else void startPlayback();
});

// Ionic mantiene las vistas en caché: se reanuda al volver y se pausa al salir
onIonViewDidEnter(() => {
  if (!prefersReducedMotion) void startPlayback();
});

onIonViewWillLeave(() => {
  pausePlayback();
});

const pillars = [
  {
    icon: bodyOutline,
    title: 'Hecho para moverse',
    text: 'Cortes que acompañan cada giro, salto y caída sin perder la forma.',
  },
  {
    icon: sparklesOutline,
    title: 'Estilo de escenario',
    text: 'Brillo, textura y color violeta para que se te vea desde la última fila.',
  },
  {
    icon: leafOutline,
    title: 'Tejidos que respiran',
    text: 'Materiales elásticos y transpirables para ensayos largos.',
  },
];
</script>

<style scoped>
/* Misma paleta violeta oscuro que la portada del inicio */
.brand {
  --k-night: #12061f;
  --k-plum: #2a0d45;
  --k-violet: #4b1a7a;
  --k-orchid: #c75aef;

  --k-surface: #ffffff;
  --k-surface-alt: #f5f1ff;
  --k-text: #1f1430;
  --k-muted: #5d5470;
  --k-accent: #5a24d1;
  --k-border: rgba(75, 26, 122, 0.12);
  --k-watermark: rgba(90, 36, 209, 0.05);

  --background: var(--k-surface);
  color: var(--k-text);
}

:root.ion-palette-dark .brand {
  --k-surface: #140a20;
  --k-surface-alt: #1c0f2d;
  --k-text: #f3eefc;
  --k-muted: #b7abcb;
  --k-accent: #c7a8ff;
  --k-border: rgba(199, 168, 255, 0.14);
  --k-watermark: rgba(199, 168, 255, 0.05);
}

/* ---------- Portada ---------- */
.brand-hero {
  position: relative;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(135deg, var(--k-night) 0%, var(--k-plum) 55%, var(--k-violet) 100%);
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  pointer-events: none;
}

.glow-a {
  width: 520px;
  height: 520px;
  right: -120px;
  top: -140px;
  background: rgba(199, 90, 239, 0.35);
}

.glow-b {
  width: 420px;
  height: 420px;
  left: -160px;
  bottom: -200px;
  background: rgba(90, 36, 209, 0.4);
}

.brand-inner {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 4.5rem 2rem 5rem;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  align-items: center;
  gap: 4rem;
  min-height: calc(100vh - 72px);
  box-sizing: border-box;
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

.brand-title {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(2.5rem, 5.2vw, 4.6rem);
  line-height: 1.05;
  margin: 0 0 1.5rem;
  max-width: 13ch;
}

.brand-title em {
  font-style: italic;
  background: linear-gradient(90deg, #e4c8ff, var(--k-orchid));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-text {
  max-width: 34rem;
  font-size: 1.15rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.82);
  margin: 0 0 2.25rem;
}

.brand-name {
  color: #e4c8ff;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.brand-stats {
  list-style: none;
  margin: 0 0 2.5rem;
  padding: 1.5rem 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;
  max-width: 34rem;
}

.brand-stats li {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.stat-value {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 1.75rem;
  line-height: 1;
  font-variant-numeric: lining-nums;
  color: #fff;
}

.stat-label {
  font-size: 0.85rem;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.68);
}

.brand-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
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

/* Vídeo vertical dentro de un marco con proporción fija: nunca desborda */
.brand-visual {
  position: relative;
  margin: 0;
  justify-self: center;
  width: 100%;
  max-width: 420px;
  display: flex;
  justify-content: center;
}

.frame-wrap {
  position: relative;
  margin: 0;
  /* El ancho se limita por la altura disponible para mantener el formato vertical */
  width: min(100%, calc((100vh - 72px - 9rem) * 9 / 16));
}

.frame-wrap::before {
  content: '';
  position: absolute;
  inset: 1.25rem -1.25rem -1.25rem 1.25rem;
  border: 1px solid rgba(228, 200, 255, 0.35);
  border-radius: 28px;
}

.frame {
  position: relative;
  aspect-ratio: 9 / 16;
  width: 100%;
  border-radius: 28px;
  overflow: hidden;
  background: var(--k-plum);
  box-shadow:
    0 30px 70px rgba(10, 2, 20, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.08);
}

.frame-video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 40%;
}

.frame-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, rgba(18, 6, 31, 0.55) 0%, transparent 35%);
  pointer-events: none;
}

.frame-toggle {
  position: absolute;
  top: 1rem;
  right: 1rem;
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

.frame-toggle:hover {
  background: rgba(90, 36, 209, 0.85);
  transform: scale(1.06);
}

.frame-toggle:focus-visible {
  outline: 2px solid var(--k-orchid);
  outline-offset: 2px;
}

.frame-badge {
  position: absolute;
  left: -1.5rem;
  bottom: 2rem;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 1.1rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #fff;
  background: rgba(42, 13, 69, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 12px 30px rgba(10, 2, 20, 0.4);
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--k-orchid);
  box-shadow: 0 0 0 4px rgba(199, 90, 239, 0.25);
}

/* ---------- Historia y pilares ---------- */
.brand-story {
  position: relative;
  overflow: hidden;
  padding: 6rem 2rem;
  background: var(--k-surface);
}

.story-word {
  position: absolute;
  top: 2rem;
  left: 50%;
  transform: translateX(-50%);
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(5rem, 18vw, 14rem);
  line-height: 1;
  color: var(--k-watermark);
  white-space: nowrap;
  pointer-events: none;
}

.story-inner {
  position: relative;
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
}

.section-kicker {
  color: var(--k-accent);
}

.section-title {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(1.9rem, 3.6vw, 2.8rem);
  line-height: 1.15;
  margin: 0 0 1rem;
  color: var(--k-text);
}

.section-title em {
  font-style: italic;
  color: var(--k-accent);
}

.section-lead {
  max-width: 36rem;
  margin: 0 auto 3.5rem;
  font-size: 1.05rem;
  line-height: 1.6;
  color: var(--k-muted);
}

.pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;
  text-align: left;
}

.pillar {
  padding: 2rem;
  border-radius: 16px;
  background: var(--k-surface-alt);
  border: 1px solid var(--k-border);
}

.pillar-icon {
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

.pillar h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
  color: var(--k-text);
}

.pillar p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.55;
  color: var(--k-muted);
}

/* ---------- Adaptación a pantallas ---------- */
@media (max-width: 960px) {
  .brand-inner {
    grid-template-columns: 1fr;
    gap: 3rem;
    min-height: 0;
    padding: 3rem 1.5rem 4rem;
  }

  .brand-visual {
    order: -1;
    max-width: 360px;
  }

  .frame-wrap {
    width: 100%;
  }

  .frame {
    aspect-ratio: 4 / 5;
  }

  .pillars {
    grid-template-columns: 1fr;
    max-width: 32rem;
    margin: 0 auto;
  }
}

@media (max-width: 640px) {
  .brand-inner {
    padding: 2rem 1.25rem 3.5rem;
  }

  .brand-visual {
    max-width: none;
  }

  .frame-wrap::before {
    display: none;
  }

  .frame {
    border-radius: 22px;
  }

  .frame-badge {
    left: 1rem;
    bottom: 1rem;
  }

  .brand-text {
    font-size: 1rem;
  }

  .brand-stats {
    gap: 1rem;
  }

  .stat-value {
    font-size: 1.4rem;
  }

  .stat-label {
    font-size: 0.78rem;
  }

  .brand-actions ion-button {
    flex: 1 1 100%;
  }

  .brand-story {
    padding: 4.5rem 1.25rem;
  }
}
</style>
