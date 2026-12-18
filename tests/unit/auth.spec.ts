import { beforeEach, describe, expect, test, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import type { AuthProvider, AuthUser } from '@/services/auth';

// Usuario que el proveedor "recuerda" al recargar la página
let persistedUser: AuthUser | null = null;

const onAuthChange = vi.fn((next: (u: AuthUser | null) => void) => {
  queueMicrotask(() => next(persistedUser));
  return () => {};
});

const fakeProvider = {
  name: 'firebase',
  supportsSocialLogin: true,
  onAuthChange,
  signIn: vi.fn(async () => fakeUser),
  signOut: vi.fn(async () => {}),
  updateProfile: vi.fn(async (update: Partial<AuthUser>) => ({ ...fakeUser, ...update })),
} as unknown as AuthProvider;

vi.mock('@/services/auth', () => ({
  getAuthProvider: vi.fn(async () => fakeProvider),
}));

const { useAuthStore, resetAuthInit } = await import('@/stores/auth');

const fakeUser: AuthUser = {
  uid: 'u1',
  email: 'ana@example.com',
  displayName: 'Ana',
  photoURL: null,
  phoneNumber: null,
  metadata: { creationTime: 'Mon, 01 Jan 2024 00:00:00 GMT', lastSignInTime: undefined },
};

describe('auth store: restaurar sesión', () => {
  beforeEach(() => {
    persistedUser = null;
    resetAuthInit();
    setActivePinia(createPinia());
  });

  test('init() restaura el usuario guardado por Firebase', async () => {
    persistedUser = fakeUser;
    const auth = useAuthStore();
    expect(auth.authReady).toBe(false);
    await auth.init();
    expect(auth.authReady).toBe(true);
    expect(auth.isAuthenticated).toBe(true);
    expect(auth.currentUser?.uid).toBe('u1');
    expect(auth.currentUser?.displayName).toBe('Ana');
  });

  test('init() sin sesión deja al usuario como invitado', async () => {
    const auth = useAuthStore();
    await auth.init();
    expect(auth.authReady).toBe(true);
    expect(auth.isAuthenticated).toBe(false);
  });

  test('init() es idempotente', async () => {
    onAuthChange.mockClear();
    const auth = useAuthStore();
    await Promise.all([auth.init(), auth.init()]);
    await auth.init();
    expect(onAuthChange).toHaveBeenCalledTimes(1);
  });

  test('login() guarda el usuario devuelto por el proveedor', async () => {
    const auth = useAuthStore();
    await auth.login('  ana@example.com ', 'secreto');
    expect(fakeProvider.signIn).toHaveBeenCalledWith('ana@example.com', 'secreto');
    expect(auth.currentUser?.email).toBe('ana@example.com');
  });

  test('updateProfile() guarda teléfono y dirección aunque el formulario cambie durante el guardado', async () => {
    persistedUser = fakeUser;
    const auth = useAuthStore();
    await auth.init();
    const form = { displayName: 'Ana B', photoURL: '', phoneNumber: ' 600123123 ', address: 'Calle 1' };
    const saving = auth.updateProfile(form);
    // Simula que la vista resetea el formulario mientras el proveedor responde
    form.address = '';
    await saving;
    expect(auth.currentUser?.displayName).toBe('Ana B');
    expect(auth.currentUser?.phoneNumber).toBe('600123123');
    expect(auth.currentUser?.address).toBe('Calle 1');
  });

  test('logout() limpia la sesión', async () => {
    persistedUser = fakeUser;
    const auth = useAuthStore();
    await auth.init();
    await auth.logout();
    expect(fakeProvider.signOut).toHaveBeenCalled();
    expect(auth.isAuthenticated).toBe(false);
  });
});

describe('router guards', () => {
  beforeEach(() => {
    persistedUser = null;
    resetAuthInit();
    setActivePinia(createPinia());
  });

  const freshRouter = async () => {
    vi.resetModules();
    // El store debe ser el mismo módulo que usa el router
    const storeModule = await import('@/stores/auth');
    storeModule.resetAuthInit();
    const { default: router } = await import('@/router');
    return router;
  };

  test('una ruta protegida espera a la sesión restaurada en vez de expulsar', async () => {
    persistedUser = fakeUser;
    const router = await freshRouter();
    await router.push('/profile');
    expect(router.currentRoute.value.path).toBe('/profile');
  });

  test('sin sesión, una ruta protegida redirige a login con redirect', async () => {
    const router = await freshRouter();
    await router.push('/edit-profile');
    expect(router.currentRoute.value.path).toBe('/login');
    expect(router.currentRoute.value.query.redirect).toBe('/edit-profile');
  });

  test('con sesión, /login redirige al perfil', async () => {
    persistedUser = fakeUser;
    const router = await freshRouter();
    await router.push('/login');
    expect(router.currentRoute.value.path).toBe('/profile');
  });

  test('sin sesión, /checkout pide iniciar sesión', async () => {
    const router = await freshRouter();
    await router.push('/checkout');
    expect(router.currentRoute.value.path).toBe('/login');
  });

  test('las rutas públicas no esperan a Firebase', async () => {
    const router = await freshRouter();
    await router.push('/catalog');
    expect(router.currentRoute.value.path).toBe('/catalog');
  });
});
