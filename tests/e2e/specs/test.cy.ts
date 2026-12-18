describe('Página de inicio', () => {
  it('redirige a /home y muestra la marca', () => {
    cy.visit('/');
    cy.url().should('include', '/home');
    cy.contains('.brand-title', 'Κίνηση');
  });
});
