<template>
  <AuthLayout>
    <ion-card class="auth-card">
      <ion-card-header>
        <ion-card-title class="text-primary">Recuperar Contraseña</ion-card-title>
        <ion-card-subtitle>Ingresa tu correo para restablecer</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Correo electrónico</ion-label>
          <ion-input 
            type="email" 
            v-model="email"
            placeholder="tucorreo@ejemplo.com"
            required
          ></ion-input>
        </ion-item>

        <ion-button 
          expand="block" 
          @click="sendResetEmail"
          :disabled="loading || !email"
        >
          <ion-spinner v-if="loading"></ion-spinner>
          <span v-else>Enviar enlace</span>
        </ion-button>

        <div class="auth-links ion-margin-top">
          <router-link to="/auth/login">
            Volver al login
          </router-link>
        </div>
      </ion-card-content>
    </ion-card>
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { 
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonItem, IonInput, IonButton, IonSpinner
} from '@ionic/vue';
import { auth } from '@/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

const router = useRouter();
const email = ref('');
const loading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

// Enviar correo de recuperación
const sendResetEmail = async () => {
  try {
    loading.value = true;
    await sendPasswordResetEmail(auth, email.value);
    successMessage.value = '¡Correo enviado! Revisa tu bandeja de entrada';
    errorMessage.value = '';
  } catch (error: any) {
    handleAuthError(error.code);
    successMessage.value = '';
  } finally {
    loading.value = false;
  }
};

// Manejador de errores específico
const handleAuthError = (code: string) => {
  const errors: { [key: string]: string } = {
    'auth/invalid-email': 'Correo inválido',
    'auth/user-not-found': 'Usuario no registrado'
  };
  errorMessage.value = errors[code] || 'Error al enviar el correo';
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