<!-- src/components/LayoutWrapper.vue -->
<template>
    <component :is="layout">
      <router-view />
    </component>
  </template>
  
  <script setup lang="ts">
 
 import { computed } from 'vue';
  import { useRoute } from 'vue-router';
  import MainLayout from '@/layouts/MainLayout.vue';
  import AuthLayout from '@/layouts/AuthLayout.vue';
  
  const route = useRoute();
  
  // Computed con tipo de retorno Component
  const layout = computed(() => {
    return route.meta.layout === 'AuthLayout' ? AuthLayout : MainLayout;
  });
  </script>