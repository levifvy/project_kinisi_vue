<template>
  <ion-app class="main-layout">
    <!-- Componentes fijos fuera del ion-content -->
    <!-- <HeaderCustom />
    <Navbar /> -->

    <!-- Contenido principal con padding para el header/navbar -->
    <ion-content class="content-area">
      <div class="content-wrapper">
        <ion-router-outlet />
      </div>
      
      <!-- Footer dentro del contenido -->
     <!-- <FooterCustom class="global-footer" /> -->
    </ion-content>
  </ion-app>
</template>

<script setup>
import { IonApp, IonContent, IonRouterOutlet } from '@ionic/vue';
import HeaderCustom from '@/layouts/partials/Header.vue';
import FooterCustom from '@/layouts/partials/Footer.vue';
import Navbar from '@/components/NavBar.vue';
</script>

<style scoped>
.main-layout {
  position: relative;
  min-height: 100vh;
}

/* Header y Navbar fijos */
HeaderCustom {
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 1000;
  height: 60px;
}

Navbar {
  position: fixed;
  top: 60px; /* Debajo del header */
  width: 100%;
  z-index: 999;
  height: 56px;
}

/* Ajustes de padding para el contenido */
.content-area {
  --padding-top: 116px; /* 60px header + 56px navbar */
  --padding-bottom: 80px; /* Espacio para el footer */
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: calc(100vh - 196px); /* Ajuste para altura total */
}

/* Footer en la parte inferior */
.global-footer {
  margin-top: auto;
  padding: 20px;
  background: #5A24D1;
  color: white;
}

@media (max-width: 768px) {
  HeaderCustom {
    height: 50px;
  }
  
  Navbar {
    height: 50px;
    top: 50px;
  }
  
  .content-area {
    --padding-top: 100px;
  }
  
  .content-wrapper {
    min-height: calc(100vh - 150px);
  }
}
</style>