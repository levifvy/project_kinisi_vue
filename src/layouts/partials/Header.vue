<template>
  <ion-header class="main-header">
    <ion-toolbar class="brand-toolbar">
      <div class="header-container">
        <!-- Sección Izquierda: Logo -->
        <div class="logo-section" @click="goToPresentation">
          <logo-component class="logo-img"/>
          <ion-title class="logo-text">Κίνηση</ion-title>
        </div>

        <!-- Espacio central libre -->

        <!-- Sección Derecha: Controles -->
        <div class="controls-section">
          <ThemeToggle class="theme-toggle" />
          <ion-menu-toggle class="mobile-toggle">
            <ion-icon :icon="menu" class="menu-icon" />
          </ion-menu-toggle>
        </div>
      </div>
    </ion-toolbar>
  </ion-header>
</template>

<script setup lang="ts">
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonMenuToggle, 
  IonIcon 
} from '@ionic/vue';
import ThemeToggle from '@/components/ThemeToggle.vue';
import { menu } from 'ionicons/icons';
import LogoComponent from '@/components/LogoComponent.vue';
import { useRouter } from 'vue-router';
const router = useRouter();
    
    const goToPresentation = () => {
      router.push('/presentation');
    };
</script>

<style scoped>
.main-header {
  --header-height: 60px;
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 1000;
  box-shadow: 0 2px 15px rgba(90, 36, 209, 0.1);
}

.brand-toolbar {
  --background: var(--ion-color-primary);
  --color: var(--ion-color-light);
  height: var(--header-height);
  padding: 0 1.5rem;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  max-width: 1280px;
  margin: 0 auto;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex: 0 1 auto;
}

.logo-text {
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  white-space: nowrap;
}

.controls-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex: 0 1 auto;
}

.theme-toggle {
  font-size: 1.2rem;
}

.mobile-toggle {
  display: none;
}

@media (max-width: 768px) {
  .brand-toolbar {
    padding: 0 1rem;
  }
  
  .logo-text {
    font-size: 1.2rem;
  }
  
  .mobile-toggle {
    display: block;
    
    .menu-icon {
      font-size: 1.6rem;
    }
  }
  
  .theme-toggle {
    margin-right: 0.5rem;
  }
}

@media (min-width: 1024px) {
  .logo-text {
    font-size: 1.6rem;
  }
  
  .controls-section {
    gap: 2rem;
  }
}
</style>