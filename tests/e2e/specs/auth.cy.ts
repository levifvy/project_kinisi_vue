// Requiere la app en modo demo (sin Firebase configurado o VITE_AUTH_PROVIDER=demo)
describe('Autenticación (modo demo)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('una ruta protegida lleva al login y vuelve tras registrarse', () => {
    cy.visit('/profile');
    cy.url().should('include', '/login');
    cy.contains('a', 'Crear cuenta').click();
    cy.url().should('include', '/register');

    cy.contains('ion-card', 'Únete a nuestra comunidad').within(() => {
      cy.get('input[autocomplete="name"]').type('Ana Prueba', { force: true });
      cy.get('input[autocomplete="email"]').type('ana@example.com', { force: true });
      cy.get('input[autocomplete="new-password"]').eq(0).type('secreto1', { force: true });
      cy.get('input[autocomplete="new-password"]').eq(1).type('secreto1', { force: true });
      cy.contains('ion-button', 'Registrarse').click();
    });

    cy.url().should('include', '/profile');
    cy.contains('.hero-name', 'Ana Prueba');
  });
});
