<template>
  <!-- Pie compacto en la misma paleta violeta oscuro que la portada y la marca -->
  <footer class="main-footer">
    <div class="footer-inner">
      <div class="footer-top">
        <router-link to="/presentation" class="footer-brand" aria-label="Κίνηση, conoce la marca">
          <logo-component class="brand-mark" aria-hidden="true" />
          <span class="brand-copy">
            <span class="brand-name">Κίνηση</span>
            <span class="brand-tagline">Ropa para bailar · Barcelona</span>
          </span>
        </router-link>

        <nav class="footer-nav" aria-label="Pie de página">
          <router-link
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="footer-link"
          >
            {{ link.label }}
          </router-link>
        </nav>

        <ul class="social-links" aria-label="Redes sociales">
          <li v-for="social in socials" :key="social.label">
            <a
              :href="social.href"
              target="_blank"
              rel="noopener noreferrer"
              class="social-link"
              :aria-label="social.label"
              :title="social.label"
            >
              <ion-icon :icon="social.icon" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>

      <div class="footer-bottom">
        <p class="copyright">
          © {{ currentYear }} Κίνηση · Hecho con
          <ion-icon :icon="heart" class="heart-icon" aria-label="amor" />
          en Barcelona
        </p>
        <button type="button" class="to-top" aria-label="Volver arriba" @click="scrollToTop">
          <span class="to-top-label">Volver arriba</span>
          <ion-icon :icon="arrowUp" aria-hidden="true" />
        </button>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import {
  logoInstagram,
  logoFacebook,
  logoPinterest,
  logoTiktok,
  heart,
  arrowUp
} from 'ionicons/icons';
import LogoComponent from '@/components/LogoComponent.vue';

const currentYear = new Date().getFullYear();

// Solo páginas que existen en la app
const links = [
  { to: '/home', label: 'Inicio' },
  { to: '/catalog', label: 'Colección' },
  { to: '/presentation', label: 'Nuestra historia' },
  { to: '/wishlist', label: 'Lista de deseos' },
  { to: '/profile', label: 'Mi cuenta' }
];

const socials = [
  { label: 'Instagram', href: 'https://instagram.com', icon: logoInstagram },
  { label: 'TikTok', href: 'https://tiktok.com', icon: logoTiktok },
  { label: 'Pinterest', href: 'https://pinterest.com', icon: logoPinterest },
  { label: 'Facebook', href: 'https://facebook.com', icon: logoFacebook }
];

// El pie vive dentro de un ion-content: se sube con su propio scroll
const scrollToTop = (event: MouseEvent) => {
  const content = (event.currentTarget as HTMLElement).closest('ion-content') as
    | (HTMLElement & { scrollToTop?: (duration?: number) => Promise<void> })
    | null;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (content?.scrollToTop) {
    content.scrollToTop(reduceMotion ? 0 : 400);
  } else {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
};
</script>

<style scoped>
.main-footer {
  --f-night: #12061f;
  --f-plum: #2a0d45;
  --f-orchid: #c75aef;
  --f-lilac: #c7a8ff;
  --f-text: #f3eefc;
  --f-muted: #b7abcb;
  --f-line: rgba(199, 168, 255, 0.14);

  position: relative;
  margin-top: auto;
  color: var(--f-text);
  background:
    radial-gradient(ellipse 60% 120% at 100% 0%, rgba(199, 90, 239, 0.16), transparent 60%),
    linear-gradient(135deg, var(--f-night) 0%, var(--f-plum) 100%);
  overflow: hidden;
}

/* Filo de luz arriba que enlaza con el resto de secciones */
.main-footer::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--f-orchid) 30%, var(--f-lilac) 70%, transparent);
  opacity: 0.7;
}

.footer-inner {
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.5rem 2rem calc(1rem + var(--ion-safe-area-bottom, 0px));
}

/* ---------- Fila principal ---------- */
.footer-top {
  display: flex;
  align-items: center;
  gap: 1.5rem 2rem;
  padding-bottom: 1.1rem;
  border-bottom: 1px solid var(--f-line);
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: inherit;
  text-decoration: none;
  flex-shrink: 0;
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  /* Halo claro para que el círculo morado del logo se lea sobre el fondo oscuro */
  box-shadow: 0 0 0 2px rgba(199, 168, 255, 0.35), 0 0 18px rgba(199, 90, 239, 0.35);
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-name {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: 1.35rem;
  letter-spacing: 0.5px;
}

.brand-tagline {
  font-size: 0.75rem;
  color: var(--f-muted);
  letter-spacing: 0.3px;
}

.footer-nav {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.25rem 0.35rem;
  margin: 0 auto;
}

.footer-link {
  color: var(--f-muted);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  transition: color 0.2s ease, background 0.2s ease;
}

.footer-link:hover,
.footer-link.router-link-active {
  color: var(--f-text);
  background: rgba(199, 168, 255, 0.1);
}

.social-links {
  display: flex;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;
  flex-shrink: 0;
}

.social-link {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--f-line);
  color: var(--f-text);
  font-size: 1.05rem;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.social-link:hover {
  background: var(--f-orchid);
  border-color: var(--f-orchid);
  color: var(--f-night);
}

/* ---------- Línea inferior ---------- */
.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 0.85rem;
}

.copyright {
  margin: 0;
  font-size: 0.8rem;
  color: var(--f-muted);
}

.heart-icon {
  color: var(--f-orchid);
  vertical-align: -2px;
  margin: 0 0.1rem;
}

.to-top {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 0;
  background: transparent;
  color: var(--f-lilac);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.3rem 0;
}

.to-top:hover {
  color: var(--f-text);
}

.footer-link:focus-visible,
.social-link:focus-visible,
.to-top:focus-visible,
.footer-brand:focus-visible {
  outline: 2px solid var(--f-lilac);
  outline-offset: 2px;
  border-radius: 999px;
}

@media (prefers-reduced-motion: reduce) {
  .footer-link,
  .social-link {
    transition: none;
  }
}

/* ---------- Tableta: la navegación pasa a su propia línea ---------- */
@media (max-width: 960px) {
  .footer-top {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .footer-nav {
    order: 3;
    flex-basis: 100%;
    justify-content: flex-start;
    margin: 0 0 0 -0.75rem;
  }
}

/* ---------- Móvil ---------- */
@media (max-width: 560px) {
  .footer-inner {
    padding: 1.25rem 1rem calc(0.85rem + var(--ion-safe-area-bottom, 0px));
  }

  .footer-top {
    gap: 0.9rem;
    padding-bottom: 0.9rem;
  }

  .brand-tagline {
    display: none;
  }

  .social-link {
    width: 34px;
    height: 34px;
  }

  .footer-nav {
    justify-content: center;
    margin: 0;
  }

  .footer-link {
    font-size: 0.85rem;
    padding: 0.3rem 0.6rem;
  }

  .copyright {
    font-size: 0.75rem;
  }

  /* En móvil la flecha sola, en un círculo, para no partir la línea */
  .to-top {
    flex-shrink: 0;
    justify-content: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 1px solid var(--f-line);
    border-radius: 50%;
  }

  .to-top-label {
    display: none;
  }
}
</style>
