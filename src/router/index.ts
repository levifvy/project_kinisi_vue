import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import HomePage from '@/views/HomePage.vue';
import { useAuthStore } from '@/stores/auth';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/home' },
  { path: '/home', name: 'HomePage', component: HomePage },
  { path: '/catalog', name: 'CatalogPage', component: () => import('@/views/CatalogPage.vue') },
  { path: '/styles', name: 'StylesPage', component: () => import('@/views/StylesPage.vue') },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/ProductDetail.vue'),
    props: true,
  },
  { path: '/cart', name: 'CartPage', component: () => import('@/views/CartPage.vue') },
  { path: '/wishlist', name: 'WishlistPage', component: () => import('@/views/WishlistPage.vue') },
  { path: '/presentation', name: 'PresentationPage', component: () => import('@/views/PresentationPage.vue') },

  // Cuenta (requiere sesión)
  {
    path: '/profile',
    name: 'ProfilePage',
    meta: { requiresAuth: true },
    component: () => import('@/views/ProfilePage.vue'),
  },
  {
    path: '/edit-profile',
    name: 'EditProfile',
    meta: { requiresAuth: true },
    component: () => import('@/views/Auth/EditProfile.vue'),
  },
  {
    path: '/update-password',
    name: 'UpdatePassword',
    meta: { requiresAuth: true },
    component: () => import('@/views/Auth/UpdatePassword.vue'),
  },
  {
    path: '/checkout',
    name: 'CheckoutPage',
    meta: { requiresAuth: true },
    component: () => import('@/views/CheckoutPage.vue'),
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    meta: { requiresAuth: true },
    component: () => import('@/views/OrderDetailPage.vue'),
  },

  // Acceso (solo invitados)
  {
    path: '/login',
    name: 'LoginPage',
    meta: { guestOnly: true },
    component: () => import('@/views/Auth/LoginPage.vue'),
  },
  {
    path: '/register',
    name: 'RegisterPage',
    meta: { guestOnly: true },
    component: () => import('@/views/Auth/RegisterPage.vue'),
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/Auth/ForgotPassword.vue'),
  },

  // Cualquier ruta desconocida vuelve al inicio
  { path: '/:pathMatch(.*)*', redirect: '/home' },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Espera a que se restaure la sesión antes de decidir el acceso
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth && !to.meta.guestOnly) return true;

  const authStore = useAuthStore();
  await authStore.init();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { path: '/profile' };
  }
  return true;
});

export default router;
