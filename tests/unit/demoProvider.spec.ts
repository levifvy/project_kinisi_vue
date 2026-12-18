import { beforeEach, describe, expect, test } from 'vitest';
import { demoProvider } from '@/services/auth/demoProvider';

describe('proveedor de autenticación demo', () => {
  beforeEach(async () => {
    localStorage.clear();
  });

  test('registra, cierra sesión y vuelve a entrar', async () => {
    const created = await demoProvider.signUp('Ana@Example.com', 'secreto1', 'Ana');
    expect(created.email).toBe('ana@example.com');
    expect(created.displayName).toBe('Ana');
    // La contraseña nunca se guarda en claro
    expect(localStorage.getItem('kinisi.demo.users')).not.toContain('secreto1');

    await demoProvider.signOut();
    const user = await demoProvider.signIn('ana@example.com', 'secreto1');
    expect(user.uid).toBe(created.uid);
  });

  test('rechaza credenciales incorrectas y correos duplicados', async () => {
    await demoProvider.signUp('ana@example.com', 'secreto1', 'Ana');
    await expect(demoProvider.signIn('ana@example.com', 'otra')).rejects.toMatchObject({
      code: 'auth/invalid-credential',
    });
    await expect(demoProvider.signUp('ana@example.com', 'secreto1', 'Ana')).rejects.toMatchObject({
      code: 'auth/email-already-in-use',
    });
    await expect(demoProvider.signUp('bea@example.com', '123', 'Bea')).rejects.toMatchObject({
      code: 'auth/weak-password',
    });
  });

  test('cambia la contraseña verificando la actual', async () => {
    await demoProvider.signUp('ana@example.com', 'secreto1', 'Ana');
    await expect(demoProvider.changePassword('mal', 'nueva123')).rejects.toMatchObject({ code: 'auth/wrong-password' });
    await demoProvider.changePassword('secreto1', 'nueva123');
    await demoProvider.signOut();
    await expect(demoProvider.signIn('ana@example.com', 'secreto1')).rejects.toBeTruthy();
    await expect(demoProvider.signIn('ana@example.com', 'nueva123')).resolves.toBeTruthy();
  });

  test('notifica el usuario restaurado al suscribirse', async () => {
    const created = await demoProvider.signUp('ana@example.com', 'secreto1', 'Ana');
    const restored = await new Promise((resolve) => {
      const stop = demoProvider.onAuthChange((user) => {
        stop();
        resolve(user);
      });
    });
    expect(restored).toMatchObject({ uid: created.uid });
  });
});
