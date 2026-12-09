import {
  EmailAuthProvider,
  FacebookAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth } from '@/services/firebase';
import { AuthError, type AuthProvider, type AuthUser, type SocialProvider } from './types';

export function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    phoneNumber: user.phoneNumber,
    metadata: {
      creationTime: user.metadata.creationTime,
      lastSignInTime: user.metadata.lastSignInTime,
    },
  };
}

function requireUser(): User {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new AuthError('auth/no-current-user');
  return user;
}

export const firebaseProvider: AuthProvider = {
  name: 'firebase',
  supportsSocialLogin: true,

  onAuthChange(callback, onError) {
    return onAuthStateChanged(getFirebaseAuth(), (user) => callback(user ? toAuthUser(user) : null), onError);
  },

  async signIn(email, password) {
    const { user } = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
    return toAuthUser(user);
  },

  async signUp(email, password, displayName) {
    const { user } = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
    if (displayName) {
      await updateProfile(user, { displayName });
    }
    return toAuthUser(user);
  },

  async signInWithSocial(provider: SocialProvider) {
    const authProvider = provider === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
    const { user } = await signInWithPopup(getFirebaseAuth(), authProvider);
    return toAuthUser(user);
  },

  async sendPasswordReset(email) {
    await sendPasswordResetEmail(getFirebaseAuth(), email);
  },

  async updateProfile(update) {
    const user = requireUser();
    await updateProfile(user, update);
    await user.reload();
    return toAuthUser(getFirebaseAuth().currentUser ?? user);
  },

  async changePassword(currentPassword, newPassword) {
    const user = requireUser();
    if (!user.email) throw new AuthError('auth/operation-not-allowed');
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
    await updatePassword(user, newPassword);
  },

  async signOut() {
    await signOut(getFirebaseAuth());
  },
};
