import 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    // Solo accesible con sesión iniciada
    requiresAuth?: boolean;
    // Solo accesible sin sesión (login, registro)
    guestOnly?: boolean;
  }
}
