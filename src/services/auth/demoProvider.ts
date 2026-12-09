import { readJSON, removeKey, writeJSON } from '@/utils/storage';
import { MIN_PASSWORD_LENGTH, isValidEmail } from '@/utils/authErrors';
import { AuthError, type AuthProvider, type AuthUser } from './types';

/**
 * Proveedor de autenticación LOCAL para desarrollo y demostraciones.
 * Se activa cuando no hay configuración de Firebase. Las cuentas viven solo en
 * el localStorage de este navegador y las contraseñas se guardan con hash
 * SHA-256 + sal. No es un sistema de seguridad real: no usar en producción.
 */

const USERS_KEY = 'kinisi.demo.users';
const SESSION_KEY = 'kinisi.demo.session';

interface StoredUser extends AuthUser {
  salt: string;
  passwordHash: string;
}

type Listener = (user: AuthUser | null) => void;
const listeners = new Set<Listener>();

const loadUsers = () => readJSON<StoredUser[]>(USERS_KEY, []);
const saveUsers = (users: StoredUser[]) => writeJSON(USERS_KEY, users);
const normalizeEmail = (email: string) => email.trim().toLowerCase();

function publicUser(user: StoredUser): AuthUser {
  const { salt: _salt, passwordHash: _hash, ...rest } = user;
  return rest;
}

function currentStoredUser(): StoredUser | null {
  const uid = readJSON<string | null>(SESSION_KEY, null);
  return uid ? (loadUsers().find((u) => u.uid === uid) ?? null) : null;
}

function emit() {
  const user = currentStoredUser();
  listeners.forEach((listener) => listener(user ? publicUser(user) : null));
}

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');

function randomId(bytes = 16): string {
  const array = new Uint8Array(bytes);
  crypto.getRandomValues(array);
  return toHex(array.buffer);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  return toHex(await crypto.subtle.digest('SHA-256', data));
}

function validateCredentials(email: string, password: string) {
  if (!email.trim()) throw new AuthError('auth/missing-email');
  if (!isValidEmail(email)) throw new AuthError('auth/invalid-email');
  if (!password) throw new AuthError('auth/missing-password');
}

function startSession(user: StoredUser) {
  user.metadata.lastSignInTime = new Date().toUTCString();
  saveUsers(loadUsers().map((u) => (u.uid === user.uid ? user : u)));
  writeJSON(SESSION_KEY, user.uid);
  emit();
}

export const demoProvider: AuthProvider = {
  name: 'demo',
  supportsSocialLogin: false,

  onAuthChange(callback) {
    listeners.add(callback);
    const user = currentStoredUser();
    queueMicrotask(() => callback(user ? publicUser(user) : null));
    return () => listeners.delete(callback);
  },

  async signIn(email, password) {
    validateCredentials(email, password);
    const user = loadUsers().find((u) => u.email === normalizeEmail(email));
    if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
      throw new AuthError('auth/invalid-credential');
    }
    startSession(user);
    return publicUser(user);
  },

  async signUp(email, password, displayName) {
    validateCredentials(email, password);
    if (password.length < MIN_PASSWORD_LENGTH) throw new AuthError('auth/weak-password');
    const users = loadUsers();
    if (users.some((u) => u.email === normalizeEmail(email))) {
      throw new AuthError('auth/email-already-in-use');
    }
    const salt = randomId();
    const now = new Date().toUTCString();
    const user: StoredUser = {
      uid: `demo-${randomId(8)}`,
      email: normalizeEmail(email),
      displayName: displayName.trim() || null,
      photoURL: null,
      phoneNumber: null,
      metadata: { creationTime: now, lastSignInTime: now },
      salt,
      passwordHash: await hashPassword(password, salt),
    };
    saveUsers([...users, user]);
    startSession(user);
    return publicUser(user);
  },

  async signInWithSocial() {
    throw new AuthError('auth/not-supported-in-demo');
  },

  async sendPasswordReset(email) {
    if (!isValidEmail(email)) throw new AuthError('auth/invalid-email');
    // En modo demo no se envían correos: se responde igual que Firebase
    // (sin revelar si la cuenta existe).
  },

  async updateProfile(update) {
    const user = currentStoredUser();
    if (!user) throw new AuthError('auth/no-current-user');
    const updated: StoredUser = { ...user, ...update };
    saveUsers(loadUsers().map((u) => (u.uid === user.uid ? updated : u)));
    emit();
    return publicUser(updated);
  },

  async changePassword(currentPassword, newPassword) {
    const user = currentStoredUser();
    if (!user) throw new AuthError('auth/no-current-user');
    if ((await hashPassword(currentPassword, user.salt)) !== user.passwordHash) {
      throw new AuthError('auth/wrong-password');
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) throw new AuthError('auth/weak-password');
    const salt = randomId();
    const updated = { ...user, salt, passwordHash: await hashPassword(newPassword, salt) };
    saveUsers(loadUsers().map((u) => (u.uid === user.uid ? updated : u)));
  },

  async signOut() {
    removeKey(SESSION_KEY);
    emit();
  },
};
