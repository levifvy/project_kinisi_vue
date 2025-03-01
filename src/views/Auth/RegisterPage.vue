<template>
  <AuthLayout>
    <ion-card class="auth-card">
      <ion-card-header>
        <ion-card-title class="text-primary">Crear Cuenta</ion-card-title>
        <ion-card-subtitle>Únete a nuestra comunidad</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Nombre completo</ion-label>
          <ion-input v-model="name" required></ion-input>
        </ion-item>

        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Correo electrónico</ion-label>
          <ion-input type="email" v-model="email" required></ion-input>
        </ion-item>

        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Contraseña</ion-label>
          <ion-input type="password" v-model="password" required></ion-input>
        </ion-item>

        <ion-item class="ion-margin-bottom">
          <ion-label position="stacked">Confirmar contraseña</ion-label>
          <ion-input type="password" v-model="confirmPassword" required></ion-input>
        </ion-item>

        <ion-button 
          expand="block" 
          @click="handleRegister"
          :disabled="loading || password !== confirmPassword"
        >
          <ion-spinner v-if="loading"></ion-spinner>
          <span v-else>Registrarse</span>
        </ion-button>

        <div class="auth-links ion-margin-top">
          <span>¿Ya tienes cuenta?</span>
          <ion-router-link @click="router.push('/auth/login')">
            Inicia sesión
          </ion-router-link>
        </div>
      </ion-card-content>
    </ion-card>
  </AuthLayout>
</template>

<script setup lang="ts">
// Importación corregida (SOLUCIÓN ERROR TS2305)
import { ref,  computed} from 'vue';
import { useRouter } from 'vue-router';
import { 
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonItem, IonInput, IonButton, IonSpinner
} from '@ionic/vue';
import { auth } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const errorMessage = ref('');

// Validar contraseñas coincidentes
const passwordsMatch = computed(() => 
  password.value === confirmPassword.value && password.value.length >= 6
);

// Registrar nuevo usuario
const handleRegister = async () => {
  if (!passwordsMatch.value) {
    errorMessage.value = 'Las contraseñas no coinciden o son demasiado cortas';
    return;
  }

  try {
    loading.value = true;
    const userCredential = await createUserWithEmailAndPassword(
      auth, 
      email.value, 
      password.value
    );
    
    // Actualizar perfil con nombre
    await updateProfile(userCredential.user, {
      displayName: name.value
    });

    router.push('/profile'); // Redirigir a perfil
  } catch (error: unknown) {
    if (error instanceof Error) {
      handleAuthError(error.message);
    }
  } finally {
    loading.value = false;
  }
};

// Manejador de errores similar al login
const handleAuthError = (code: string) => {
  const errors: { [key: string]: string } = {
    'auth/email-already-in-use': 'El correo ya está registrado',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
    'auth/invalid-email': 'Correo electrónico inválido'
  };
  errorMessage.value = errors[code] || 'Error en el registro';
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