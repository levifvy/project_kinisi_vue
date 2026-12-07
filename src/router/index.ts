import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue';
import { useAuthStore } from '@/stores/auth';


const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home'
  },
  { 
    path: '/home',
    name: 'HomePage',
    component: HomePage
  },
  { 
    path: '/catalog', 
    name: 'CatalogPage',
    component: () => import('@/views/CatalogPage.vue')
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/ProductDetail.vue'),
    props: true
  },
  { 
    path: '/cart', 
    name: 'CartPage',
    component: () => import('@/views/CartPage.vue')
  },
  { 
    path: '/profile',
    meta: { requiresAuth: true },
    component: () => import('@/views/ProfilePage.vue')
  },
  { 
    path: '/checkout', 
    component: () => import('@/views/CheckoutPage.vue')
  },
  { 
    path: '/wishlist', 
    component: () => import('@/views/WishlistPage.vue')
  },
  { 
    path: '/login',
    meta: { guestOnly: true },
    component: () => import('@/views/Auth/LoginPage.vue')
  },
  { 
    path: '/register',
    meta: { guestOnly: true },
    component: () => import('@/views/Auth/RegisterPage.vue')
  },
  { 
    path: '/forgot-password', 
    component: () => import('@/views/Auth/ForgotPassword.vue')
  },
  {
    path: '/edit-profile',
    meta: { requiresAuth: true },
    component: () => import('@/views/Auth/EditProfile.vue')
  },
  {
    path: '/update-password',
    component: () => import('@/views/Auth/ForgotPassword.vue')
  },
  {
    path: '/presentation',
    name: 'PresentationPage',
    component: () => import('@/views/PresentationPage.vue')
  },
  {
    // Cualquier ruta desconocida vuelve al inicio
    path: '/:pathMatch(.*)*',
    redirect: '/home'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Espera a que Firebase restaure la sesión antes de decidir el acceso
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

export default router
