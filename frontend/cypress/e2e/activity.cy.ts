/// <reference types="cypress" />

/**
 * ContextFlow - Full Lifecycle E2E Suite
 * 
 * This test verifies the core value proposition:
 * 1. Account Creation (Registration)
 * 2. Secure Login
 * 3. Session Initiation & Real-time Tracking
 * 4. Vault Persistence (Encryption & Network)
 */
describe('ContextFlow - Registration & Activity Tracking', () => {
  const uniqueEmail = `tester-${Date.now()}@example.com`;
  const password = 'Password@123';
  const username = 'E2E_Tester';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('http://localhost:5173');

    // Intercepts for synchronization
    cy.intercept('POST', '**/api/auth/register/').as('registerReq');
    cy.intercept('POST', '**/api/auth/login/').as('loginReq');
    cy.intercept('POST', '**/api/vault/sessions/').as('saveSession');
  });

  it('should register a new account and complete a session cycle', () => {
    // 1. REGISTRATION PHASE
    cy.get('h1').then(($h1) => {
      if (!$h1.text().includes('Create Account')) {
        // Toggle to signup mode if not already there
        cy.contains("Don't have an account?").click();
      }
    });

    cy.get('h1').should('contain', 'Create Account');

    // Fill registration form
    cy.get('input[type="email"]').type(uniqueEmail);
    cy.get('input[type="text"]').type(username); // Username field

    // Enter password twice
    cy.get('input[type="password"]').eq(0).type(password); // Master Password
    cy.get('input[type="password"]').eq(1).type(password); // Confirm Password

    // Small wait for UI animations
    cy.wait(500);

    // Submit registration
    cy.get('button[type="submit"]').click();

    // Wait for register API
    cy.wait('@registerReq').its('response.statusCode').should('be.oneOf', [200, 201]);

    // System might auto-login or redirect back to login. Let's ensure we are in the dashboard.
    // If it redirects to login, perform login.
    cy.url().then((url) => {
      if (url.includes('/login')) {
        cy.get('input[type="email"]').clear().type(uniqueEmail);
        cy.get('input[type="password"]').first().type(password);
        cy.get('button[type="submit"]').click();
        cy.wait('@loginReq');
      }
    });

    cy.url().should('not.include', '/login');

    // 2. SESSION TRACKING PHASE
    const sessionTitle = `Productive Morning - ${new Date().toLocaleDateString()}`;

    // Ensure Workspace is loaded
    cy.get('input[placeholder*="What are you working on"]').should('be.visible').type(sessionTitle);
    cy.contains('button', /Start/i).click();

    // Verify session UI
    cy.contains('h2', sessionTitle).should('be.visible');
    cy.get('textarea').should('be.visible').type('Implementing critical features. Monitoring focus.');

    // 3. TIMING & DEBOUNCE (Content Modified log)
    // Wait for the debounce timer (3s in Workspace.tsx) to trigger a log
    cy.wait(3500);

    // 4. CROSS-PAGE PERSISTENCE
    cy.contains('nav a', /Analytics/i).click();
    cy.url().should('include', '/analytics');

    // Go back to Dashboard
    cy.contains('nav a', /Dashboard/i).click();
    cy.url().should('include', '/');

    // Confirm timer is still running
    cy.contains('h2', sessionTitle).should('be.visible');

    // 5. SECURE TO VAULT
    cy.contains('button', /Secure to Vault/i).should('not.be.disabled').click();

    // Verify API request payload is encrypted
    cy.wait('@saveSession').then((interception) => {
      expect(interception.response?.statusCode).to.equal(201);
      const body = interception.request.body;

      // Fields should be encrypted, not raw
      expect(body).to.have.property('encrypted_title');
      expect(body).to.have.property('encrypted_notes');
      expect(body).to.have.property('encrypted_steps');

      // Check that the title is actually encrypted (not plain text)
      expect(body.encrypted_title).to.not.equal(sessionTitle);
    });

    // 6. VERIFY IN TIMELINE
    cy.url().should('include', '/timeline');
    cy.contains(sessionTitle).should('be.visible');
  });
});