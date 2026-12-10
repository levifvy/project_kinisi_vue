import legacy from '@vitejs/plugin-legacy';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

const isTest = Boolean(process.env.VITEST);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue({
      template: {
        // En tests, las rutas absolutas a /public (p. ej. /assets/hero-poster.jpg)
        // se dejan tal cual en lugar de convertirlas en imports que Node no resuelve.
        transformAssetUrls: isTest ? { includeAbsolute: false } : undefined,
      },
    }),
    // El plugin legacy solo hace falta en el build de producción
    !isTest && legacy(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Ionic se sirve como un único trozo de proveedor cacheable (~540 kB, ~140 kB gzip;
    // su versión legacy para navegadores antiguos ronda los 615 kB)
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        // Firebase y Ionic en trozos propios: se cachean entre despliegues
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) return 'firebase';
          if (id.includes('node_modules/@ionic') || id.includes('node_modules/@stencil')) return 'ionic';
          return undefined;
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/unit/setup.ts'],
    include: ['tests/unit/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/**/*.d.ts', 'src/main.ts'],
    },
  },
});
