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
          <ion-router-link @click="router.push('/auth/register')">
            Crear cuenta
          </ion-router-link>
          <ion-router-link @click="router.push('/auth/forgot-password')">
            ¿Olvidaste tu contraseña?
          </ion-router-link>
        </div>
      </ion-card-content>
    </ion-card>
  </AuthLayout>
</template>

<script setup lang="ts">
// Importación corregida (SOLUCIÓN ERROR TS2305)
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { 
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonItem, IonInput, IonButton, IonSpinner, IonIcon
} from '@ionic/vue';
import { logoGoogle, logoFacebook } from 'ionicons/icons';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { auth } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  FacebookAuthProvider,
  signInWithPopup 
} from 'firebase/auth';

const router = useRouter();
const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

// Manejar login con email/contraseña
const handleLogin = async () => {
  if (!email.value || !password.value) {
    errorMessage.value = 'Todos los campos son requeridos';
    return;
  }

  try {
    loading.value = true;
    await signInWithEmailAndPassword(auth, email.value, password.value);
    router.push('/'); // Redirigir al home después de login
  } catch (error: unknown) {
    if (error instanceof Error) {
      handleAuthError(error.message);
    }
  } finally {
    loading.value = false;
  }
};

// Autenticación con Google - Versión corregida
const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
    router.push('/');
  } catch (error) {
    const errorCode = (error as { code?: string }).code || 'unknown';
    handleAuthError(errorCode); // <- Usar errorCode en lugar de error.code
  }
};

// Autenticación con Facebook - Versión corregida
const signInWithFacebook = async () => {
  const provider = new FacebookAuthProvider();
  try {
    await signInWithPopup(auth, provider);
    router.push('/');
  } catch (error) {
    const errorCode = (error as { code?: string }).code || 'unknown';
    handleAuthError(errorCode); // <- Usar errorCode en lugar de error.code
  }
};

// Mapear errores de Firebase a mensajes entendibles
const handleAuthError = (code: string) => {
  const errors: { [key: string]: string } = {
    'auth/invalid-email': 'Correo electrónico inválido',
    'auth/user-disabled': 'Cuenta deshabilitada',
    'auth/user-not-found': 'Usuario no registrado',
    'auth/wrong-password': 'Contraseña incorrecta',
    'auth/popup-closed-by-user': 'Popup de autenticación cerrado'
  };
  errorMessage.value = errors[code] || 'Error al autenticar';
};
</script>

<style scoped>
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