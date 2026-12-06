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
    component: () => import('@/views/Auth/LoginPage.vue')
  },
  { 
    path: '/register', 
    component: () => import('@/views/Auth/RegisterPage.vue')
  },
  { 
    path: '/forgot-password', 
    component: () => import('@/views/Auth/ForgotPassword.vue')
  },
  {
    path: '/edit-profile',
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
