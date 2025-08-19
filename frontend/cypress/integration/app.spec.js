describe('MedChain Application', () => {
  beforeEach(() => {
    // Mock API for fetching records
    cy.intercept('GET', '**/api/records*', {
      statusCode: 200,
      body: [
        {
          recordId: 1,
          patientId: 'P12345',
          name: 'John Doe',
          diagnosis: 'Common cold',
          treatment: 'Rest and fluids',
          medications: 'Paracetamol',
          timestamp: Date.now(),
          createdBy: '0x123...',
          isActive: true
        }
      ]
    }).as('getRecords');

    // Visit the app's root page
    cy.visit('/');
  });

  describe('Initial State', () => {
    it('should show connect wallet message when not connected', () => {
      cy.get('.no-records-message').should('be.visible')
        .and('contain', 'Please connect your wallet');
    });

    it('should have all required UI elements', () => {
      cy.get('#connect-wallet').should('exist');
      cy.get('#search-input').should('exist');
      cy.get('#add-record-btn').should('exist');
      cy.get('#export-btn').should('exist');
    });
  });

  describe('Wallet Connection', () => {
    beforeEach(() => {
      // Mock successful wallet connection
      cy.window().then((win) => {
        win.ethereum = {
          request: cy.stub().resolves(['0x123...']),
          on: cy.stub(),
          removeListener: cy.stub()
        };
      });
    });

    it('should connect wallet successfully', () => {
      cy.get('#connect-wallet').click();
      cy.get('.loading-state').should('be.visible');
      cy.wait('@getRecords');
      cy.get('#records-grid').should('be.visible');
    });

    it('should show error message on connection failure', () => {
      // Override mock to reject connection request
      cy.window().then((win) => {
        win.ethereum.request.rejects(new Error('User rejected'));
      });

      cy.get('#connect-wallet').click();
      cy.get('.error-message').should('be.visible')
        .and('contain', 'Error connecting wallet');
    });
  });

  describe('Record Management', () => {
    beforeEach(() => {
      // Mock connected wallet state
      cy.window().then((win) => {
        win.ethereum = {
          request: cy.stub().resolves(['0x123...']),
          on: cy.stub(),
          removeListener: cy.stub()
        };
      });
      cy.get('#connect-wallet').click();
      cy.wait('@getRecords');
    });

    it('should display records in the grid', () => {
      cy.get('#records-grid').should('be.visible');
      cy.get('.record-card').should('have.length', 1);
      cy.get('.record-card').first().should('contain', 'John Doe');
    });

    it('should filter records by search query', () => {
      cy.get('#search-input').type('John');
      cy.get('.record-card').should('have.length', 1);
      cy.get('#search-input').clear().type('Jane');
      cy.get('.record-card').should('have.length', 0);
    });

    it('should open add record modal', () => {
      cy.get('#add-record-btn').click();
      cy.get('#record-modal').should('be.visible');
      cy.get('#record-form').should('exist');
    });

    it('should add new record successfully', () => {
      // Mock successful record addition
      cy.intercept('POST', '**/api/records', {
        statusCode: 200,
        body: { message: 'Record added successfully' }
      }).as('addRecord');

      cy.get('#add-record-btn').click();
      cy.get('#patient-id').type('P67890');
      cy.get('#patient-name').type('Jane Smith');
      cy.get('#diagnosis').type('Flu');
      cy.get('#treatment').type('Rest and medication');
      cy.get('#medications').type('Tamiflu');
      cy.get('#record-form').submit();

      cy.wait('@addRecord');
      cy.get('.toast-success').should('be.visible');
      cy.get('#record-modal').should('not.be.visible');
    });

    it('should delete record successfully', () => {
      // Mock successful record deletion
      cy.intercept('DELETE', '**/api/records/*', {
        statusCode: 200,
        body: { message: 'Record deleted successfully' }
      }).as('deleteRecord');

      cy.get('.record-card').first().find('.delete-btn').click();
      cy.get('.confirm-delete-modal').should('be.visible');
      cy.get('.confirm-delete-btn').click();

      cy.wait('@deleteRecord');
      cy.get('.toast-success').should('be.visible');
    });
  });

  describe('Export Functionality', () => {
    beforeEach(() => {
      // Mock connected wallet state again
      cy.window().then((win) => {
        win.ethereum = {
          request: cy.stub().resolves(['0x123...']),
          on: cy.stub(),
          removeListener: cy.stub()
        };
      });
      cy.get('#connect-wallet').click();
      cy.wait('@getRecords');
    });

    it('should export records to CSV', () => {
      cy.get('#export-btn').click();
      // Check that the CSV file was downloaded
      cy.readFile('cypress/downloads/records.csv').should('exist');
    });
  });

  describe('Error Handling', () => {
    it('should show error message on API failure', () => {
      // Mock API failure for fetching records
      cy.intercept('GET', '**/api/records*', {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('getRecordsError');

      cy.window().then((win) => {
        win.ethereum = {
          request: cy.stub().resolves(['0x123...']),
          on: cy.stub(),
          removeListener: cy.stub()
        };
      });

      cy.get('#connect-wallet').click();

      cy.get('.error-message').should('be.visible')
        .and('contain', 'Error loading records');
    });

    it('should show retry button on error', () => {
      cy.intercept('GET', '**/api/records*', {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('getRecordsError');

      cy.window().then((win) => {
        win.ethereum = {
          request: cy.stub().resolves(['0x123...']),
          on: cy.stub(),
          removeListener: cy.stub()
        };
      });

      cy.get('#connect-wallet').click();

      cy.get('.retry-btn').should('be.visible');
      cy.get('.retry-btn').click();
      cy.get('.loading-state').should('be.visible');
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to mobile viewport', () => {
      cy.viewport('iphone-6');
      cy.get('.record-card').should('have.css', 'width', '100%');
      cy.get('#search-input').should('have.css', 'width', '100%');
    });

    it('should adapt to tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.get('.record-card').should('have.css', 'width', '50%');
    });

    it('should adapt to desktop viewport', () => {
      cy.viewport(1280, 720);
      cy.get('.record-card').should('have.css', 'width', '33.333%');
    });
  });
});
