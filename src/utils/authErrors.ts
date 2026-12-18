const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'El correo electrónico no es válido.',
  'auth/missing-email': 'Introduce tu correo electrónico.',
  'auth/missing-password': 'Introduce tu contraseña.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/user-not-found': 'No hay ninguna cuenta con ese correo.',
  'auth/wrong-password': 'La contraseña no es correcta.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/invalid-login-credentials': 'Correo o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  'auth/network-request-failed': 'Sin conexión con el servidor. Revisa tu conexión a internet.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de inicio de sesión antes de terminar.',
  'auth/cancelled-popup-request': 'Se canceló el inicio de sesión.',
  'auth/popup-blocked':
    'El navegador bloqueó la ventana emergente. Permite las ventanas emergentes e inténtalo de nuevo.',
  'auth/account-exists-with-different-credential': 'Ya tienes una cuenta con ese correo usando otro método de acceso.',
  'auth/operation-not-allowed': 'Este método de acceso no está habilitado en Firebase.',
  'auth/unauthorized-domain': 'Este dominio no está autorizado en la consola de Firebase.',
  'auth/invalid-api-key': 'La configuración de Firebase no es válida (API key). Revisa el archivo .env.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    'La configuración de Firebase no es válida (API key). Revisa el archivo .env.',
  'auth/requires-recent-login': 'Por seguridad, vuelve a iniciar sesión antes de hacer este cambio.',
  'auth/not-supported-in-demo': 'Esta opción no está disponible en modo demo.',
  'auth/no-current-user': 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
};

/** Extrae el código de un error de Firebase / AuthError, o 'unknown'. */
export function getAuthErrorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error && typeof error.code === 'string') {
    return error.code;
  }
  return 'unknown';
}

/** Convierte cualquier error de autenticación en un mensaje en español para el usuario. */
export function getAuthErrorMessage(
  error: unknown,
  fallback = 'No se pudo completar la operación. Inténtalo de nuevo.',
): string {
  return MESSAGES[getAuthErrorCode(error)] ?? fallback;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isValidEmail = (email: string): boolean => EMAIL_RE.test(email.trim());
export const MIN_PASSWORD_LENGTH = 6;
