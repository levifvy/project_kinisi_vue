<template>
  <ion-footer class="main-footer" mode="ios">
    <ion-toolbar class="footer-toolbar">
      <ion-grid class="max-width-1200">
        <ion-row class="footer-content">
          <!-- Sección de Navegación -->
          <ion-col size="12" size-md="3">
            <div class="footer-section">
              <h3 class="footer-heading">Descubrir</h3>
              <nav class="footer-nav">
                <a href="/catalog" class="footer-link">Catálogo</a>
                <a href="/new-arrivals" class="footer-link">Nuevos Lanzamientos</a>
                <a href="/collections" class="footer-link">Colecciones</a>
                <a href="/sale" class="footer-link">Ofertas</a>
              </nav>
            </div>
          </ion-col>

          <!-- Sección de Soporte -->
          <ion-col size="12" size-md="3">
            <div class="footer-section">
              <h3 class="footer-heading">Soporte</h3>
              <nav class="footer-nav">
                <a href="/contact" class="footer-link">Contacto</a>
                <a href="/shipping" class="footer-link">Envíos</a>
                <a href="/returns" class="footer-link">Devoluciones</a>
                <a href="/faq" class="footer-link">Preguntas Frecuentes</a>
              </nav>
            </div>
          </ion-col>

          <!-- Sección Legal -->
          <ion-col size="12" size-md="3">
            <div class="footer-section">
              <h3 class="footer-heading">Legal</h3>
              <nav class="footer-nav">
                <a href="/privacy" class="footer-link">Privacidad</a>
                <a href="/terms" class="footer-link">Términos</a>
                <a href="/cookies" class="footer-link">Cookies</a>
                <a href="/ethics" class="footer-link">Ética</a>
              </nav>
            </div>
          </ion-col>

          <!-- Sección de Redes Sociales -->
          <ion-col size="12" size-md="3">
            <div class="footer-section">
              <h3 class="footer-heading">Conectar</h3>
              <div class="social-links">
                <a href="https://instagram.com" target="_blank" class="social-link">
                  <ion-icon :icon="logoInstagram" aria-label="Instagram" />
                </a>
                <a href="https://facebook.com" target="_blank" class="social-link">
                  <ion-icon :icon="logoFacebook" aria-label="Facebook" />
                </a>
                <a href="https://pinterest.com" target="_blank" class="social-link">
                  <ion-icon :icon="logoPinterest" aria-label="Pinterest" />
                </a>
                <a href="https://tiktok.com" target="_blank" class="social-link">
                  <ion-icon :icon="logoTiktok" aria-label="TikTok" />
                </a>
              </div>
            </div>
          </ion-col>
        </ion-row>

        <!-- Copyright y Marca -->
        <ion-row class="footer-bottom">
          <ion-col size="12">
            <div class="copyright-container">
              <div class="brand-logo">
                <span class="brand-text">Κίνηση</span>
                <div class="decorative-line"></div>
              </div>
              <p class="copyright-text">
                © {{ currentYear }} Todos los derechos reservados<br>
                Crafted with <ion-icon :icon="heart" class="heart-icon" /> in Barcelona
              </p>
            </div>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-toolbar>
  </ion-footer>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonFooter,
  IonToolbar,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
} from '@ionic/vue';
import {
  logoInstagram,
  logoFacebook,
  logoPinterest,
  logoTiktok,
  heart
} from 'ionicons/icons';

const currentYear = ref<number>(new Date().getFullYear());
</script>

<style scoped>
/* Fondo del footer con degradado desde #8F29A9 hasta #EF58F7 */
.main-footer {
  --background: linear-gradient(135deg, #8F29A9 0%, #EF58F7 100%);
  background: var(--background); /* Añade esta línea */
  color: #D9D4FF;
  margin-top: auto;
  position: relative;
  z-index: 10;
  border-top: 2px solid rgba(0, 0, 0, 0.1);
}

.footer-toolbar {
  --background: transparent;
  --border-width: 0;
  background: transparent !important; /* Fuerza transparencia */
  --padding-top: 2.5rem;
  --padding-bottom: 2rem;
  position: relative;
  z-index: 2;
}

/* Añadimos este pseudo-elemento para el degradado */
.main-footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #8F29A9 0%, #EF58F7 100%);
  z-index: 1;
}

.footer-content,
.footer-bottom {
  position: relative;
  z-index: 3;
}

/* Actualizamos el z-index del contenido */
.max-width-1200 {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-content {
  padding-bottom: 2rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  margin-bottom: 1.5rem;
}

.footer-section {
  margin-bottom: 2rem;
}

/* Encabezados usando #D9D4FF  */
.footer-heading {
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: 1px;
  color: #FFFFFF;  /* Cambiar a blanco puro */
  text-shadow: 0 2px 4px rgba(90, 36, 209, 0.3); /* Sombra más pronunciada */
  margin-bottom: 1.5rem;
  padding-left: 1.2rem;
  position: relative;
  display: inline-block;
  background: rgba(255, 255, 255, 0.1); /* Fondo sutil para destacar */
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
}

.footer-heading::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 80%;  /* Aumentar altura */
  background: #9D85FF;  /* Cambiar color a más vibrante */
  border-radius: 2px;
  box-shadow: 0 2px 4px rgba(157, 133, 255, 0.3); /* Añadir sombra */
}

/* Añadimos efecto hover para mejor interacción */
.footer-heading:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  transition: all 0.3s ease;
}

/* Enlaces con color de la paleta (#9D85FF) */
.footer-nav {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.footer-link {
  color: #D9D4FF; /* Mantener color original */
  background: rgba(255, 255, 255, 0.05); /* Fondo sutil */
  text-decoration: none;
  font-size: 0.95rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0.4rem 1rem;
  border-radius: 6px;
}

.footer-link:hover {
  background: rgba(255, 255, 255, 0.15);
  box-shadow: 0 2px 8px rgba(101, 16, 118, 0.2);
  color: #FFFFFF; /* Blanco al hover */
  transform: translateX(5px);
}

/* Redes Sociales usando #D9D4FF con sutiles sombras */
.social-links {
  color: #D9D4FF;
  filter: drop-shadow(0 2px 4px rgba(101, 16, 118, 0.2));
  display: flex;
  gap: 1.5rem;
  margin-top: 1rem;
}

.social-link {
  color: #D9D4FF;
  font-size: 1.6rem;
  transition: all 0.3s ease;
}

.social-link:hover {
  color: #C75AEF;
  filter: drop-shadow(0 3px 6px rgba(199, 90, 239, 0.3));
  transform: translateY(-2px);
}

.footer-bottom {
  text-align: center;
}

.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.brand-text {
  font-family: 'Playfair Display', serif;
  font-size: 1.8rem;
  letter-spacing: 1px;
  color: #FFFFFF; /* Blanco para mejor contraste */
  text-shadow: 0 2px 4px rgba(90, 36, 209, 0.3);
}

.decorative-line {
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #C75AEF 0%, #9D85FF 100%);
}

.copyright-text {
  font-size: 0.85rem;
  opacity: 0.8;
  line-height: 1.6;
  margin: 0;
}

.heart-icon {
  color: red; /* #FF69B4 Rosa más vibrante */
  vertical-align: middle;
  filter: drop-shadow(0 2px 2px rgba(255, 105, 180, 0.3));
  margin: 0 0.2rem;
}

@media (max-width: 768px) {
  .footer-content {
    gap: 2rem;
  }
  
  .footer-section {
    text-align: center;
  }

  .footer-heading::before {
    display: none;
  }

  .footer-link {
    justify-content: center;
  }

  .social-links {
    justify-content: center;
  }
}
</style>