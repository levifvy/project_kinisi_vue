<template>
  <ion-page>
    <AppHeader>
      <ion-toolbar class="profile-header">
        <ion-buttons slot="start">
          <ion-back-button default-href="/home" :color="themeStore.isDark ? 'light' : 'dark'"></ion-back-button>
        </ion-buttons>
        <ion-title>Mi Perfil</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="handleLogout">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </AppHeader>

    <ion-content class="profile-content">
      <!-- Sección de información del usuario -->
      <div class="profile-header-section">
        <div class="avatar-container">
          <ion-avatar class="user-avatar">
            <img :src="user?.photoURL || '/default-avatar.png'" alt="Avatar del usuario">
          </ion-avatar>
          <ion-button fill="clear" class="edit-button" @click="router.push('/edit-profile')">
            <ion-icon :icon="createOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>
        
        <h2 class="user-name">{{ user?.displayName || 'Usuario' }}</h2>
        <p v-if="formattedJoinDate" class="member-since">Miembro desde {{ formattedJoinDate }}</p>
      </div>

      <!-- Sección de acciones rápidas -->
      <ion-list class="actions-section">
        <ion-item button @click="router.push('/update-password')">
          <ion-icon :icon="lockClosedOutline" slot="start"></ion-icon>
          <ion-label>Cambiar contraseña</ion-label>
        </ion-item>
        
        <ion-item button @click="scrollToOrders">
          <ion-icon :icon="bagHandleOutline" slot="start"></ion-icon>
          <ion-label>Historial de pedidos</ion-label>
        </ion-item>
      </ion-list>

      <!-- Detalles de la cuenta -->
      <ion-list class="details-section">
        <ion-item class="detail-item">
          <ion-icon :icon="mailOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>Correo electrónico</h3>
            <p>{{ user?.email || 'No registrado'}}</p>
          </ion-label>
        </ion-item>

        <ion-item class="detail-item" button @click="router.push('/edit-profile')">
          <ion-icon :icon="callOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>Número de teléfono</h3>
            <p>{{ user?.phoneNumber || 'No registrado' }}</p>
          </ion-label>
        </ion-item>

        <ion-item class="detail-item" button @click="router.push('/edit-profile')">
          <ion-icon :icon="locationOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>Dirección de envío</h3>
            <p>{{ user?.address || 'No registrada' }}</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <!-- Tarjetas guardadas -->
      <div class="payment-section">
        <ion-list-header>
          <ion-label>Métodos de pago (demostración)</ion-label>
        </ion-list-header>
        <ion-card v-for="card in paymentMethods" :key="card.id" class="payment-card">
          <ion-card-content>
            <div class="card-details">
              <ion-icon :icon="cardOutline" />
              <span>**** {{ card.last4 }}</span>
            </div>
          </ion-card-content>
        </ion-card>
      </div>

      <ion-card id="order-history">
        <ion-card-header>
          <ion-card-title>Historial de Pedidos</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-list>
            <ion-item v-if="userOrders.length === 0" lines="none">
              <ion-label>Aún no tienes pedidos</ion-label>
            </ion-item>
            <ion-item v-for="order in userOrders" :key="order.id">
              <ion-label>
                <h2>Orden #{{ order.id }}</h2>
                <p>{{ new Date(order.date).toLocaleDateString() }}</p>
                <p>Total: {{ formatPrice(order.total) }}</p>
              </ion-label>
              <ion-button fill="clear" @click="viewOrder(order.id)">
                Detalles
              </ion-button>
            </ion-item>
          </ion-list>
        </ion-card-content>
      </ion-card>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from '@/layouts/partials/AppHeader.vue';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { 
  IonPage, IonToolbar, IonTitle, IonContent, 
  IonAvatar, IonItem, IonLabel, IonList, IonButton, 
  IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonBackButton, IonButtons, IonListHeader
} from '@ionic/vue';
import { 
  mailOutline, callOutline, locationOutline, createOutline,
  logOutOutline, lockClosedOutline, bagHandleOutline,
  cardOutline // Icono genérico para tarjetas
} from 'ionicons/icons';
import { useThemeStore } from '@/stores/theme';
import { useAuthStore } from '@/stores/auth';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatPrice } from '@/utils/format';
import { useOrdersStore } from '@/stores/orders';

const router = useRouter();
const themeStore = useThemeStore();
const authStore = useAuthStore();

// Datos del usuario
const user = computed(() => authStore.currentUser);
const formattedJoinDate = computed(() => 
  user.value?.metadata?.creationTime 
    ? format(new Date(user.value.metadata.creationTime), 'd MMM yyyy', { locale: es })
    : ''
);

// Métodos de pago de ejemplo
const paymentMethods = ref([
  { id: 1, type: 'visa', last4: '1234' },
  { id: 2, type: 'mastercard', last4: '5678' }
]);


const ordersStore = useOrdersStore();
const userOrders = computed(() => ordersStore.ordersFor(user.value?.uid));

const scrollToOrders = () => {
  document.getElementById('order-history')?.scrollIntoView({ behavior: 'smooth' });
};

const viewOrder = (orderId: string) => {
  router.push({ path: '/checkout', query: { id: orderId } });
};

const handleLogout = async () => {
  try {
    await authStore.logout();
    router.push('/login');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
};
</script>

<style scoped>
/* Variables de tema */
.profile-content {
  --background-primary: #5A24D1;
  --background-secondary: #D9D4FF;
  --text-primary: #2A1157;
  --text-secondary: #651076;
  --card-background: #FFFFFF;
}

.ion-palette-dark .profile-content {
  --background-primary: #2A1157;
  --background-secondary: #1A0B30;
  --text-primary: #D9D4FF;
  --text-secondary: #9D85FF;
  --card-background: #3B1E6B;
}

/* Estilos del encabezado */
.profile-header {
  --background: linear-gradient(135deg, #5A24D1 0%, #8F29A9 100%);
  --color: var(--text-primary);
}

.profile-header-section {
  background: var(--background-primary);
  padding: 2rem 1rem;
  text-align: center;
  position: relative;
}

.user-avatar {
  width: 120px;
  height: 120px;
  margin: 0 auto 1rem;
  border: 3px solid var(--text-primary);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.user-name {
  color: var(--text-primary);
  font-size: 1.8rem;
  margin: 0.5rem 0;
}

.member-since {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

/* Secciones interactivas */
.actions-section,
.details-section,
.payment-section {
  background: var(--card-background);
  margin: 1rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.detail-item {
  --padding-start: 1rem;
  --padding-end: 1rem;
  --min-height: 64px;
}

.payment-card {
  margin: 0.5rem;
  background: var(--background-secondary);
  border-radius: 8px;
  
  ion-icon {
    font-size: 2rem;
    margin-right: 1rem;
    color: var(--text-secondary);
  }
}

/* Botones y acciones */
.edit-button {
  position: absolute;
  right: calc(50% - 60px);
  bottom: 10px;
  --color: var(--text-secondary);
}

ion-button[slot="end"] {
  --color: var(--text-primary);
}

@media (max-width: 768px) {
  .profile-header-section {
    padding: 1rem;
  }
  
  .user-avatar {
    width: 100px;
    height: 100px;
  }
  
  .user-name {
    font-size: 1.4rem;
  }
}
</style>