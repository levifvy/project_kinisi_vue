import { describe, expect, test } from 'vitest';
import { getAuthErrorCode, getAuthErrorMessage, isValidEmail } from '@/utils/authErrors';
import { safeRedirect } from '@/router/redirect';

describe('mensajes de error de autenticación', () => {
  test('traduce los códigos conocidos de Firebase', () => {
    expect(getAuthErrorMessage({ code: 'auth/invalid-credential' })).toBe('Correo o contraseña incorrectos.');
    expect(getAuthErrorMessage({ code: 'auth/email-already-in-use' })).toMatch(/Ya existe/);
  });

  test('usa el mensaje por defecto con errores desconocidos', () => {
    expect(getAuthErrorCode(new Error('boom'))).toBe('unknown');
    expect(getAuthErrorMessage('x', 'Fallo')).toBe('Fallo');
  });

  test('valida correos', () => {
    expect(isValidEmail('ana@example.com')).toBe(true);
    expect(isValidEmail('ana@')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});

describe('safeRedirect', () => {
  test('acepta rutas internas', () => {
    expect(safeRedirect('/profile')).toBe('/profile');
    expect(safeRedirect('/cart?x=1')).toBe('/cart?x=1');
  });

  test('rechaza destinos externos o raros', () => {
    expect(safeRedirect('https://evil.example')).toBe('/home');
    expect(safeRedirect('//evil.example')).toBe('/home');
    expect(safeRedirect('/\\evil.example')).toBe('/home');
    expect(safeRedirect(['/profile'], '/x')).toBe('/x');
  });
});
