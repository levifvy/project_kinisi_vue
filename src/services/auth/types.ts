export interface UserMetadata {
  creationTime?: string;
  lastSignInTime?: string;
}

/** Usuario de la app, independiente del proveedor de autenticación. */
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  metadata: UserMetadata;
}

export interface ProfileUpdate {
  displayName?: string | null;
  photoURL?: string | null;
}

export type SocialProvider = 'google' | 'facebook';

/** Error de autenticación con un código estable (mismo formato que Firebase). */
export class AuthError extends Error {
  constructor(
    public readonly code: string,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'AuthError';
  }
}

/**
 * Contrato común de los proveedores (Firebase o demo local).
 * Las vistas nunca hablan con el proveedor: usan el store `auth`.
 */
export interface AuthProvider {
  readonly name: 'firebase' | 'demo';
  readonly supportsSocialLogin: boolean;
  /** Se llama con el usuario actual cada vez que cambia la sesión. Devuelve la función para dejar de escuchar. */
  onAuthChange(callback: (user: AuthUser | null) => void, onError?: (error: unknown) => void): () => void;
  signIn(email: string, password: string): Promise<AuthUser>;
  signUp(email: string, password: string, displayName: string): Promise<AuthUser>;
  signInWithSocial(provider: SocialProvider): Promise<AuthUser>;
  sendPasswordReset(email: string): Promise<void>;
  updateProfile(update: ProfileUpdate): Promise<AuthUser>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  signOut(): Promise<void>;
}
