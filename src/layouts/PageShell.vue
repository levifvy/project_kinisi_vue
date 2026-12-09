<template>
  <!--
    Estructura común de las páginas: el contenido ocupa al menos todo el alto
    disponible y el pie queda siempre al final, aunque la página sea corta.
  -->
  <div class="page-shell">
    <div class="page-main">
      <slot />
    </div>
    <AppFooter v-if="footer" />
  </div>
</template>

<script setup lang="ts">
import AppFooter from '@/layouts/partials/AppFooter.vue';

withDefaults(defineProps<{ footer?: boolean }>(), { footer: true });
</script>

<style scoped>
.page-shell {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.page-main {
  /* Bloque normal (no flex): así los contenedores con margin: 0 auto
     siguen ocupando todo el ancho disponible */
  flex: 1 0 auto;
  min-width: 0;
}
</style>
