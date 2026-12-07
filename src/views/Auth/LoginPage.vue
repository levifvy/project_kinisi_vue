<template>
  <AuthLayout>
    <!-- Formulario de Login -->
    <ion-card class="auth-card">
      <ion-card-header>
        <ion-card-title class="text-primary">Bienvenido a Κίνηση</ion-card-title>
        <ion-card-subtitle>Inicia sesión para continuar</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <!-- Formulario con validación -->
        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Correo electrónico</ion-label>
          <ion-input 
            type="email" 
            v-model="email"
            placeholder="tucorreo@ejemplo.com"
            required
          ></ion-input>
        </ion-item>

        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Contraseña</ion-label>
          <ion-input 
            type="password" 
            v-model="password"
            placeholder="••••••••"
            required
          ></ion-input>
        </ion-item>

        <!-- Mensaje de error -->
        <ion-text v-if="errorMessage" color="danger">
          <p class="auth-message">{{ errorMessage }}</p>
        </ion-text>

        <!-- Botones de acción -->
        <ion-button 
          expand="block" 
          @click="handleLogin"
          :disabled="loading"
        >
          <ion-spinner v-if="loading"></ion-spinner>
          <span v-else>Ingresar</span>
        </ion-button>

        <!-- Autenticación Social -->
        <div class="social-auth ion-margin-top">
          <ion-button fill="clear" @click="signInWithGoogle">
            <ion-icon :icon="logoGoogle" slot="icon-only"></ion-icon>
          </ion-button>
          
          <ion-button fill="clear" @click="signInWithFacebook">
            <ion-icon :icon="logoFacebook" slot="icon-only"></ion-icon>
          </ion-button>
        </div>

        <!-- Enlaces adicionales -->
        <div class="auth-links ion-margin-top">
          <router-link to="/register">
            Crear cuenta
          </router-link>
          <router-link to="/forgot-password">
            ¿Olvidaste tu contraseña?
          </router-link>
        </div>
      </ion-card-content>
    </ion-card>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonItem, IonLabel, IonInput, IonButton, IonSpinner, IonIcon, IonText
} from '@ionic/vue';
import { logoGoogle, logoFacebook } from 'ionicons/icons';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { auth, googleProvider } from '@/firebase';
import {
  signInWithEmailAndPassword,
  FacebookAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

// Tras iniciar sesión, vuelve a la página protegida que se pidió (?redirect=)
// o al inicio. Solo se aceptan rutas internas para evitar redirecciones abiertas.
const goAfterLogin = () => {
  const redirect = route.query.redirect;
  const target =
    typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
      ? redirect
      : '/home';
  router.replace(target);
};

// Manejar login con email/contraseña
const handleLogin = async () => {
  if (!email.value || !password.value) {
    errorMessage.value = 'Todos los campos son requeridos';
    return;
  }

  try {
    loading.value = true;
    errorMessage.value = '';
    const { user } = await signInWithEmailAndPassword(auth, email.value, password.value);
    authStore.setUser(user);
    goAfterLogin();
  } catch (error) {
    handleAuthError((error as { code?: string }).code ?? 'unknown');
  } finally {
    loading.value = false;
  }
};

// Autenticación con Google
const signInWithGoogle = async () => {
  try {
    const { user } = await signInWithPopup(auth, googleProvider);
    authStore.setUser(user);
    goAfterLogin();
  } catch (error) {
    handleAuthError((error as { code?: string }).code ?? 'unknown');
  }
};

// Autenticación con Facebook
const signInWithFacebook = async () => {
  try {
    const { user } = await signInWithPopup(auth, new FacebookAuthProvider());
    authStore.setUser(user);
    goAfterLogin();
  } catch (error) {
    handleAuthError((error as { code?: string }).code ?? 'unknown');
  }
};

// Mapear errores de Firebase a mensajes entendibles
const handleAuthError = (code: string) => {
  const errors: { [key: string]: string } = {
    'auth/invalid-email': 'Correo electrónico inválido',
    'auth/user-disabled': 'Cuenta deshabilitada',
    'auth/user-not-found': 'Usuario no registrado',
    'auth/wrong-password': 'Contraseña incorrecta',
    'auth/invalid-credential': 'Correo o contraseña incorrectos',
    'auth/popup-closed-by-user': 'Popup de autenticación cerrado'
  };
  errorMessage.value = errors[code] || 'Error al autenticar';
};
</script>

<style scoped>
.auth-message {
  margin: 0 0 12px;
  font-size: 0.9rem;
  text-align: center;
}

.auth-card {
  max-width: 500px;
  margin: 2rem auto;
  border-radius: 15px;
}

.social-auth {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.auth-links {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
</style>