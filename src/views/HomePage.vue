<template>
  <ion-page>
    <ion-content class="main-content">
      <NavBar />
      <!-- Hero Section -->
      <div class="hero-section">
      <!-- Modificar las líneas 7 y 8 del template -->
      <video autoplay muted loop class="hero-video">
        <source src="/assets/hero-video.webm" type="video/webm">
        <source src="/assets/hero-video-optimized.mp4" type="video/mp4">
        <img src="/jersey_ambar.jpg" alt="Colección principal">
      </video>
      <!-- Fin de la modificación -->  

        <div class="hero-content">
          <h1 class="brand-title">Κίνηση</h1>
          <p class="brand-subtitle">Donde el movimiento se encuentra con la elegancia</p>
          <ion-button 
            shape="round" 
            class="cta-button"
            @click="goToCatalog"
          >
            Descubre la colección
            <ion-icon :icon="arrowForward" slot="end"></ion-icon>
          </ion-button>
        </div>
      </div>

      <!-- Featured Products Grid -->
      <div class="featured-section">
        <h2 class="section-title">Colección Destacada</h2>
        
        <div class="products-grid">
          <div 
            v-for="(product, index) in featuredProducts" 
            :key="index" 
            class="product-card"
            :style="{ 'background-image': `url(${product.image})` }"
          >
            <div class="product-overlay">
              <h3 class="product-title">{{ product.name }}</h3>
              <ion-button fill="clear" class="shop-button">
                Ver Detalles
              </ion-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Value Propositions -->
      <div class="value-section">
        <div class="value-card">
          <ion-icon :icon="shieldCheckmark" class="value-icon"></ion-icon>
          <h3>Calidad Garantizada</h3>
          <p>Materiales premium y acabados perfectos</p>
        </div>
        
        <div class="value-card">
          <ion-icon :icon="rocket" class="value-icon"></ion-icon>
          <h3>Envío Express</h3>
          <p>Recibe tu pedido en 24-48h</p>
        </div>
        
        <div class="value-card">
          <ion-icon :icon="leaf" class="value-icon"></ion-icon>
          <h3>Sostenibilidad</h3>
          <p>Producción eco-friendly</p>
        </div>
      </div>
      <FooterCustom class="global-footer" />
    </ion-content>
    
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonButton, IonIcon } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { arrowForward, shieldCheckmark, rocket, leaf } from 'ionicons/icons';
import FooterCustom from '@/layouts/partials/Footer.vue';
import type { Product } from '@/types';
import NavBar from '@/components/NavBar.vue';

// En el script setup, agregar para mejor manejo de assets
const videoPath = new URL('/assets/hero-video.mp4', import.meta.url).href;
const fallbackImage = new URL('/jersey_ambar.jpg', import.meta.url).href;

const router = useRouter();
const goToCatalog = () => router.push('/catalog');

const featuredProducts = [
  { 
    name: 'Vestidos Étereos', 
    image: '/vestido_violeta.jpg',
    category: 'vestidos'
  },
  { 
    name: 'Jerseys Premium', 
    image: '/jersey_capucha.jpg',
    category: 'jerseys'
  },
  { 
    name: 'Calzado Urbano', 
    image: '/zapatos_boreal.jpg',
    category: 'zapatos'
  },
  { 
    name: 'Accesorios Únicos', 
    image: '/collar_ebano.jpg',
    category: 'accesorios'
  },
  { 
    name: 'Sombrero Vitalidad', 
    image: '/sombrero_vitalidad.jpg',
    category: 'sombreros'
  },
  { 
    name: 'Bolso Comodidad', 
    image: '/bolso_comodidad.jpg',
    category: 'Accesorios'
  }
];
</script>

<style scoped>
.main-content {
  --background: var(--ion-background-color);
}

/* Hero Section */
.hero-section {
  position: relative;
  height: 70vh;
  min-height: 500px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-video {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  min-width: 100%;
  min-height: 100%;
  filter: brightness(0.7);
  object-fit: cover;
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  color: white;
  padding: 20px;
  max-width: 800px;
}

.brand-title {
  font-size: 4rem;
  font-weight: 300;
  letter-spacing: 4px;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.brand-subtitle {
  font-size: 1.5rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.cta-button {
  --background: var(--ion-color-primary);
  --color: white;
  --padding-top: 20px;
  --padding-bottom: 20px;
  --padding-start: 40px;
  --padding-end: 40px;
  font-size: 1.1rem;
  transition: transform 0.3s ease;
}

.cta-button:hover {
  transform: translateY(-2px);
}

/* Featured Products Grid */
.featured-section {
  padding: 4rem 2rem;
  background: var(--ion-color-light);
}

.section-title {
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 3rem;
  color: var(--ion-text-color);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.product-card {
  aspect-ratio: 1;
  background-size: cover;
  background-position: center;
  border-radius: 15px;
  overflow: hidden;
  position: relative;
  transition: transform 0.3s ease;
}

.product-card:hover {
  transform: translateY(-5px);
}

.product-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1.5rem;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
  color: white;
}

.product-title {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.shop-button {
  --color: white;
  --background-hover: rgba(255,255,255,0.1);
}

/* Value Propositions */
.value-section {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2rem;
  padding: 4rem 2rem;
  background: var(--ion-color-medium-contrast);
}

.value-card {
  flex: 1 1 300px;
  text-align: center;
  padding: 2rem;
  background: var(--ion-color-light-shade);
  border-radius: 15px;
  transition: transform 0.3s ease;
}

.value-card:hover {
  transform: translateY(-5px);
}

.value-icon {
  font-size: 3rem;
  color: var(--ion-color-primary);
  margin-bottom: 1rem;
}

@media (max-width: 768px) {
  .brand-title {
    font-size: 2.5rem;
  }
  
  .brand-subtitle {
    font-size: 1.2rem;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .value-section {
    flex-direction: column;
  }
}
</style>