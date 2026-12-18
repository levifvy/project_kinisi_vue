// Requiere la app en modo demo (sin Firebase configurado o VITE_AUTH_PROVIDER=demo)
describe('Autenticación (modo demo)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('una ruta protegida lleva al login y vuelve tras registrarse', () => {
    cy.visit('/profile');
    cy.url().should('include', '/login');
    cy.contains('a', 'Crear cuenta').click();

    cy.get('ion-input[autocomplete="name"] input').type('Ana Prueba', { force: true });
    cy.get('ion-input[type="email"] input').type('ana@example.com', { force: true });
    cy.get('ion-input[autocomplete="new-password"] input').eq(0).type('secreto1', { force: true });
    cy.get('ion-input[autocomplete="new-password"] input').eq(1).type('secreto1', { force: true });
    cy.contains('ion-button', 'Registrarse').click();

    cy.url().should('include', '/profile');
    cy.contains('.user-name', 'Ana Prueba');
  });
});
