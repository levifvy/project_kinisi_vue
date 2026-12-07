import { beforeEach, describe, expect, test, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { User as FirebaseUser } from 'firebase/auth'

// Usuario que Firebase "recuerda" al recargar la página
let persistedUser: Partial<FirebaseUser> | null = null

vi.mock('@/firebase', () => ({ auth: {} }))
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth, next: (u: unknown) => void) => {
    queueMicrotask(() => next(persistedUser))
    return () => {}
  }),
  signOut: vi.fn(async () => {}),
}))

const { useAuthStore, resetAuthInit } = await import('@/stores/auth')

const fakeUser = {
  uid: 'u1',
  email: 'ana@example.com',
  displayName: 'Ana',
  photoURL: null,
  phoneNumber: null,
  metadata: { creationTime: 'Mon, 01 Jan 2024 00:00:00 GMT', lastSignInTime: undefined },
} as unknown as FirebaseUser

describe('auth store: restaurar sesión', () => {
  beforeEach(() => {
    persistedUser = null
    resetAuthInit()
    setActivePinia(createPinia())
  })

  test('init() restaura el usuario guardado por Firebase', async () => {
    persistedUser = fakeUser
    const auth = useAuthStore()
    expect(auth.authReady).toBe(false)
    await auth.init()
    expect(auth.authReady).toBe(true)
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.currentUser?.uid).toBe('u1')
    expect(auth.currentUser?.displayName).toBe('Ana')
  })

  test('init() sin sesión deja al usuario como invitado', async () => {
    const auth = useAuthStore()
    await auth.init()
    expect(auth.authReady).toBe(true)
    expect(auth.isAuthenticated).toBe(false)
  })

  test('init() es idempotente', async () => {
    const { onAuthStateChanged } = await import('firebase/auth')
    vi.mocked(onAuthStateChanged).mockClear()
    const auth = useAuthStore()
    await Promise.all([auth.init(), auth.init()])
    await auth.init()
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1)
  })
})

describe('router guards', () => {
  beforeEach(() => {
    persistedUser = null
    resetAuthInit()
    setActivePinia(createPinia())
  })

  const freshRouter = async () => {
    vi.resetModules()
    // El store debe ser el mismo módulo que usa el router
    const storeModule = await import('@/stores/auth')
    storeModule.resetAuthInit()
    const { default: router } = await import('@/router')
    return router
  }

  test('una ruta protegida espera a la sesión restaurada en vez de expulsar', async () => {
    persistedUser = fakeUser
    const router = await freshRouter()
    await router.push('/profile')
    expect(router.currentRoute.value.path).toBe('/profile')
  })

  test('sin sesión, una ruta protegida redirige a login con redirect', async () => {
    const router = await freshRouter()
    await router.push('/edit-profile')
    expect(router.currentRoute.value.path).toBe('/login')
    expect(router.currentRoute.value.query.redirect).toBe('/edit-profile')
  })

  test('con sesión, /login redirige al perfil', async () => {
    persistedUser = fakeUser
    const router = await freshRouter()
    await router.push('/login')
    expect(router.currentRoute.value.path).toBe('/profile')
  })

  test('las rutas públicas no esperan a Firebase', async () => {
    const router = await freshRouter()
    await router.push('/catalog')
    expect(router.currentRoute.value.path).toBe('/catalog')
  })
})
