<template>
    <IonPage>
      <AppHeader />
      <IonContent :fullscreen="true" class="presentation-container">
        <!-- Sección principal con grid responsivo -->
        <div class="main-grid">
          <!-- Columna de video con overlay y efectos -->
          <div class="video-column">
            <div class="video-overlay"></div>
            <video autoplay loop muted playsinline class="hero-video">
              <source src="/assets/presentation.mp4" type="video/mp4" />
              <source src="/assets/presentation.webm" type="video/webm" />
              
            </video>
          </div>
    
          <!-- Columna de contenido con escalado responsivo -->
          <div class="content-column">
            <div class="content-card">
              <h1 class="main-heading">
                <span class="gradient-text">¡Muévete con estilo, vive con pasión!</span>
                <span class="gradient-text"></span>
              </h1>
    
              <div class="text-container">
                <p class="paragraph animate-fade-in">
                  Bienvenidos a <span class="brand-name">Κίνηση</span>, donde el movimiento encuentra su expresión.
                  Diseñamos prendas que se adaptan a tu arte, desde los giros más suaves hasta los breakdances más intensos.
                </p>
    
                <div class="divider"></div>
    
                <p class="paragraph animate-fade-in">
                  Colección 2025: Tecnología textil meets expresión urbana.<br>
                  <span class="highlight">+30% flexibilidad</span> • <span class="highlight">Diseño ergonómico</span>
                </p>
              </div>
    
              <IonButton class="cta-button" @click="goToCatalog">
                <span class="button-content">
                  <span class="button-text">Explora la colección</span>
                  <span class="button-icon">→</span>
                </span>
              </IonButton>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  </template>
    
  <script setup lang="ts">
  import { IonPage, IonContent, IonButton } from '@ionic/vue';
  import { useRouter } from 'vue-router';
  import AppHeader from '@/layouts/partials/AppHeader.vue';
    
  const router = useRouter();
    
  const goToCatalog = () => {
    router.push('/catalog');
  };
  </script>
    
  <style scoped lang="postcss">
  /* Estilos base responsivos */
  .presentation-container {
    --primary-gradient: linear-gradient(135deg, #5A24D1 0%, #8F29A9 50%, #C75AEF 100%);
    --text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
    
  .main-grid {
    @apply min-h-screen grid grid-cols-1 lg:grid-cols-2 relative;
  }
    
  /* Columna de video con efectos */
  .video-column {
    @apply relative h-[60vh] lg:h-screen overflow-hidden;
  }
    
  .hero-video {
    @apply w-full h-full object-cover object-center;
    filter: grayscale(20%) contrast(110%);
  }
    
  .video-overlay {
    @apply absolute inset-0 z-10;
    background: linear-gradient(45deg, rgba(90, 36, 209, 0.15) 0%, rgba(199, 90, 239, 0.1) 100%);
  }
    
  /* Columna de contenido */
  .content-column {
    @apply flex items-center justify-center p-6 lg:p-12 xl:p-20 bg-[#5A24D1];
  }
    
  .content-card {
    @apply bg-[#D9D4FF] text-[#1A1A1A] p-8 lg:p-12 rounded-2xl shadow-2xl;
    max-width: 680px;
    transition: transform 0.3s ease;
  }
    
  .content-card:hover {
    transform: translateY(-5px);
  }
    
  /* Tipografía y efectos de texto */
  .main-heading {
    @apply text-4xl xl:text-5xl font-bold mb-8 leading-tight;
  }
    
  .gradient-text {
    background: linear-gradient(45deg, #651076, #C75AEF);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    display: block;
    text-shadow: var(--text-shadow);
  }
    
  .paragraph {
    @apply text-lg xl:text-xl leading-relaxed mb-6;
    color: rgba(0, 0, 0, 0.85);
  }
    
  .brand-name {
    @apply font-bold text-[#651076] tracking-wide;
    text-shadow: var(--text-shadow);
  }
    
  /* Elementos decorativos */
  .divider {
    @apply w-24 h-1 bg-[#9D85FF] my-8 rounded-full;
    opacity: 0.8;
  }
    
  .highlight {
    @apply font-semibold text-[#5A24D1] whitespace-nowrap;
  }
    
  /* Botón CTA mejorado */
  .cta-button {
    @apply w-full mt-8 overflow-hidden;
    --background: #9D85FF;
    --border-radius: 12px;
    --padding: 18px;
    --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
    
  .button-content {
    @apply flex items-center justify-center space-x-3;
  }
    
  .button-text {
    @apply text-lg font-semibold;
    color: #1A1A1A;
  }
    
  .button-icon {
    @apply text-xl transition-transform;
  }
    
  .cta-button:hover .button-icon {
    transform: translateX(3px);
  }
    
  .cta-button::part(native) {
    transition: var(--transition);
  }
    
  .cta-button:hover::part(native) {
    background: #8F29A9;
    transform: scale(1.02);
  }
    
  /* Animaciones */
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
    
  .animate-fade-in {
    animation: fade-in 1s ease-out both;
  }
    
  /* Media queries para responsividad */
  @media (max-width: 1024px) {
    .content-card {
      @apply p-6;
    }
    
    .main-heading {
      @apply text-3xl;
    }
  }
    
  @media (max-width: 768px) {
    .video-column {
      height: 45vh;
    }
    
    .content-column {
      @apply px-4 py-12;
    }
    
    .paragraph {
      @apply text-base;
    }
  }
  </style>
  