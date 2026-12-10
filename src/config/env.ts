/**
 * Lectura centralizada de variables de entorno (ver .env.example).
 * Ningún otro módulo debe leer import.meta.env directamente.
 */

const read = (value: string | undefined): string => (value ?? '').trim();

export const firebaseConfig = {
  apiKey: read(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: read(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: read(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: read(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: read(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: read(import.meta.env.VITE_FIREBASE_APP_ID),
};

/** Firebase solo se usa si están los datos mínimos para inicializarlo. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
);

/** URL del emulador de Auth (p. ej. http://127.0.0.1:9099). Vacío = no se usa. */
export const authEmulatorUrl = read(import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_URL);

/**
 * Proveedor de autenticación activo:
 * - 'firebase' si hay configuración de Firebase.
 * - 'demo' en caso contrario: cuentas locales guardadas en el navegador, solo para
 *   desarrollo y demostraciones. Se puede forzar con VITE_AUTH_PROVIDER=demo.
 */
export type AuthProviderName = 'firebase' | 'demo';

export const authProviderName: AuthProviderName =
  read(import.meta.env.VITE_AUTH_PROVIDER) === 'demo' || !isFirebaseConfigured ? 'demo' : 'firebase';

/**
 * Envío del comprobante de compra por correo:
 * - 'emailjs' si están las tres claves de EmailJS (servicio pensado para enviar
 *   desde el navegador sin exponer credenciales SMTP).
 * - 'http' si hay un endpoint propio (Cloud Function, API...) que recibe el correo ya montado.
 * - 'demo' en caso contrario: el correo se guarda en el navegador y se puede ver desde el pedido.
 * Se puede forzar con VITE_MAIL_PROVIDER.
 */
export type MailProviderName = 'emailjs' | 'http' | 'demo';

export const emailjsConfig = {
  serviceId: read(import.meta.env.VITE_EMAILJS_SERVICE_ID),
  templateId: read(import.meta.env.VITE_EMAILJS_TEMPLATE_ID),
  publicKey: read(import.meta.env.VITE_EMAILJS_PUBLIC_KEY),
};

export const receiptEndpoint = read(import.meta.env.VITE_RECEIPT_ENDPOINT);

const isEmailjsConfigured = Boolean(emailjsConfig.serviceId && emailjsConfig.templateId && emailjsConfig.publicKey);

const resolveMailProvider = (): MailProviderName => {
  const forced = read(import.meta.env.VITE_MAIL_PROVIDER);
  if (forced === 'demo') return 'demo';
  if (forced === 'emailjs' && isEmailjsConfigured) return 'emailjs';
  if (forced === 'http' && receiptEndpoint) return 'http';
  if (isEmailjsConfigured) return 'emailjs';
  if (receiptEndpoint) return 'http';
  return 'demo';
};

export const mailProviderName: MailProviderName = resolveMailProvider();
