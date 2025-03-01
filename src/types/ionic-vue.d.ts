// Ionic Vue Type Declarations
declare module '@ionic/vue' {
  export * from '@ionic/vue/dist/types/index';
}

// Vite Client Types
declare module 'vite/client' {
  interface ImportMetaEnv {
    readonly VITE_API_KEY: string;
    // Agrega otras variables de entorno aquí
  }
}