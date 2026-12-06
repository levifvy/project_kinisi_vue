import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue';


const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home'
  },
  { 
    path: '/home',
    name: 'HomePage',
    component: HomePage,
    meta: { layout: 'MainLayout' } // Usar string como identificador
  },
  { 
    path: '/catalog', 
    name: 'CatalogPage',
    component: () => import('@/views/CatalogPage.vue'),
    meta: { layout: 'MainLayout' }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/ProductDetail.vue'),
    meta: { layout: 'MainLayout' },
    props: true
  },
  { 
    path: '/cart', 
    name: 'CartPage',
    component: () => import('@/views/CartPage.vue'),
    meta: { layout: 'MainLayout' }
  },
  { 
    path: '/profile', 
    component: () => import('@/views/ProfilePage.vue'),
    meta: { layout: 'MainLayout' }
  },
  { 
    path: '/checkout', 
    component: () => import('@/views/CheckoutPage.vue'),
    meta: { layout: 'MainLayout' }
  },
  { 
    path: '/wishlist', 
    component: () => import('@/views/WishlistPage.vue'),
    meta: { layout: 'MainLayout' }
  },
  { 
    path: '/login', 
    component: () => import('@/views/Auth/LoginPage.vue'),
    meta: { layout: 'AuthLayout' } // Ejemplo de layout alternativo
  },
  { 
    path: '/register', 
    component: () => import('@/views/Auth/RegisterPage.vue'),
    meta: { layout: 'AuthLayout' }
  },
  { 
    path: '/forgot-password', 
    component: () => import('@/views/Auth/ForgotPassword.vue'),
    meta: { layout: 'AuthLayout' }
  },
  {
    path: '/edit-profile',
    component: () => import('@/views/Auth/EditProfile.vue'),
    meta: { layout: 'MainLayout' }
  },
  {
    path: '/update-password',
    component: () => import('@/views/Auth/ForgotPassword.vue'),
    meta: { layout: 'AuthLayout' }
  },
  {
    path: '/presentation',
    name: 'PresentationPage',
    component: () => import('@/views/PresentationPage.vue')
  },
  {
    path: '/authLayout',
    name: 'AuthLayout',
    component: () => import('@/layouts/AuthLayout.vue')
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

export default router
