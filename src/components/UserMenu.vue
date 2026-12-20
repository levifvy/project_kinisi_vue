<template>
  <div class="user-menu-wrap">
    <button
      type="button"
      class="avatar-trigger"
      :aria-label="`Menú de la cuenta de ${displayName}`"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="openMenu"
    >
      <UserAvatar :name="user?.displayName" :email="user?.email" :photo-url="user?.photoURL" :size="36" />
    </button>

    <ion-popover
      ref="popoverRef"
      :is-open="open"
      :event="triggerEvent"
      alignment="end"
      class="user-menu"
      @did-dismiss="open = false"
    >
      <div class="menu-head">
        <UserAvatar :name="user?.displayName" :email="user?.email" :photo-url="user?.photoURL" :size="44" />
        <div class="menu-who">
          <strong>{{ displayName }}</strong>
          <span>{{ user?.email }}</span>
        </div>
      </div>
      <nav class="menu-list" role="menu">
        <button v-for="item in items" :key="item.to" type="button" role="menuitem" @click="go(item.to)">
          <ion-icon :icon="item.icon" aria-hidden="true" />
          <span>{{ item.label }}</span>
          <span v-if="item.count" class="menu-count">{{ item.count }}</span>
        </button>
        <hr />
        <button type="button" role="menuitem" class="danger" @click="logout">
          <ion-icon :icon="logOutOutline" aria-hidden="true" />
          <span>Cerrar sesión</span>
        </button>
      </nav>
    </ion-popover>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonIcon, IonPopover, toastController } from '@ionic/vue';
import { bagCheckOutline, heartOutline, logOutOutline, personCircleOutline, settingsOutline } from 'ionicons/icons';
import UserAvatar from '@/components/UserAvatar.vue';
import { useAuthStore } from '@/stores/auth';
import { useOrdersStore } from '@/stores/orders';
import { useWishlistStore } from '@/stores/wishlist';

const router = useRouter();
const authStore = useAuthStore();
const orders = useOrdersStore();
const wishlist = useWishlistStore();

const user = computed(() => authStore.currentUser);
const displayName = computed(() => user.value?.displayName || user.value?.email?.split('@')[0] || 'Mi cuenta');

const items = computed(() => [
  { to: '/profile', label: 'Mi perfil', icon: personCircleOutline, count: 0 },
  {
    to: '/profile#pedidos',
    label: 'Mis pedidos',
    icon: bagCheckOutline,
    count: orders.ordersFor(user.value?.uid).length,
  },
  { to: '/wishlist', label: 'Lista de deseos', icon: heartOutline, count: wishlist.count },
  { to: '/edit-profile', label: 'Ajustes de la cuenta', icon: settingsOutline, count: 0 },
]);

const open = ref(false);
const triggerEvent = ref<Event>();
const popoverRef = ref<{ $el?: HTMLIonPopoverElement } | null>(null);

const openMenu = (event: Event) => {
  triggerEvent.value = event;
  open.value = true;
};

const closePopover = async () => {
  const el = popoverRef.value?.$el;
  if (open.value && el?.dismiss) {
    await el.dismiss().catch(() => {});
  }
  open.value = false;
};

const go = async (to: string) => {
  await closePopover();
  await router.push(to);
};

const logout = async () => {
  await closePopover();
  await nextTick();
  try {
    await authStore.logout();
    await router.push('/home');
    const toast = await toastController.create({
      message: 'Has cerrado sesión',
      duration: 2000,
      cssClass: 'kinisi-toast',
    });
    await toast.present();
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
};
</script>

<style scoped>
.user-menu-wrap {
  display: inline-flex;
  align-items: center;
}

.avatar-trigger {
  display: inline-flex;
  padding: 2px;
  margin-left: 4px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  background: none;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.avatar-trigger:hover {
  transform: scale(1.05);
}

.avatar-trigger:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

.user-menu {
  --width: 280px;
}

.menu-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1rem 0.75rem;
}

.menu-who {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.menu-who strong {
  font-size: 0.95rem;
}

.menu-who span {
  overflow: hidden;
  color: var(--ion-color-medium);
  font-size: 0.8rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-list {
  display: flex;
  flex-direction: column;
  padding: 0.25rem 0.5rem 0.5rem;
}

.menu-list button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.65rem 0.6rem;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--ion-text-color);
  font: inherit;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
}

.menu-list button:hover,
.menu-list button:focus-visible {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  outline: none;
}

.menu-list ion-icon {
  font-size: 1.2rem;
  color: var(--ion-color-primary);
}

.menu-count {
  margin-left: auto;
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(var(--ion-color-primary-rgb), 0.12);
  color: var(--ion-color-primary);
  font-size: 0.75rem;
  font-weight: 700;
  text-align: center;
}

.menu-list hr {
  width: 100%;
  margin: 0.35rem 0;
  border: 0;
  border-top: 1px solid rgba(var(--ion-text-color-rgb, 0, 0, 0), 0.08);
}

.menu-list .danger,
.menu-list .danger ion-icon {
  color: var(--ion-color-danger);
}
</style>
