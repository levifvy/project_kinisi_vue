import { createApp } from 'vue';
import { 
  IonicVue, 
  IonHeader, 
  IonToolbar, 
  IonButtons, 
  IonMenuButton,
  IonMenuToggle,
  IonSegment, 
  IonSegmentButton, 
  IonIcon, 
  IonButton, 
  IonTitle 
} from '@ionic/vue';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia';
import { useThemeStore } from './stores/theme';
import { useAuthStore } from './stores/auth';
import { syncUserScopedStores } from './stores/sync';

// ======================
// Importaciones de estilos
// ======================

/* Core CSS requerido para que los componentes de Ionic funcionen correctamente */
import '@ionic/vue/css/core.css';

/* CSS básico para aplicaciones construidas con Ionic */
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* Utilidades CSS opcionales */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

// Tema personalizado y estilos compartidos
import './theme/variables.css';
import './theme/global.css';

/**
 * Modo oscuro en Ionic
 * -----------------------------------------------------
 * Para más información, visita:
 * https://ionicframework.com/docs/theming/dark-mode
 */
import '@ionic/vue/css/palettes/dark.class.css';

// ======================
// Configuración principal
// ======================
const pinia = createPinia();
const app = createApp(App)
  .use(pinia)
  .use(IonicVue, {
    hardwareBackButton: false // Controla el botón de retroceso en dispositivos móviles
  })
  .use(router);

// ======================
// Registro de componentes globales
// ======================
const components = {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonMenuToggle,
  IonSegment,
  IonSegmentButton,
  IonIcon,
  IonButton,
  IonTitle
};

Object.entries(components).forEach(([name, component]) => {
  app.component(name, component);
});

// ======================
// Inicialización de la app
// ======================
useThemeStore(pinia).init();
// Restaura la sesión guardada (Firebase o modo demo) para no perderla al recargar
useAuthStore(pinia).init();
// Carrito y lista de deseos de cada usuario
syncUserScopedStores(pinia);

router.isReady().then(() => {
  app.mount('#app');
});
