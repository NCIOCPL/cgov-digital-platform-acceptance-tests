/// <reference types="Cypress" />
import { And } from 'cypress-cucumber-preprocessor/steps';

And('DIS URL is site section plus {string}', (path) => {
    cy.location('pathname').should('eq', `${Cypress.env('test_site_section')}/${path}-${Cypress.env('randomStr')}`);
});

And('user enters {string} as DIS drugs in combination', (value) => {
    cy.get('[data-drupal-selector="edit-field-drugs-in-combination-wrapper"] .ck-content[contenteditable=true]')
        .should('be.visible').then(($editor) => {
            $editor[0].ckeditorInstance.data.set(value);
        });
});

And('user sets DIS dates to {string}, {string}, and {string}', (posted, updated, reviewed) => {
    for (const [field, value] of Object.entries({
        field_date_posted: posted,
        field_date_updated: updated,
        field_date_reviewed: reviewed
    })) {
        cy.get(`input[name^="${field}"][type="date"]`).clear().type(value);
    }
});

And('DIS intro text reads {string}', (text) => {
    cy.contains('.cgdp-pdq-dis [class*="intro-text"]', text).should('be.visible');
});

And('DIS pronunciation is {string} with audio ID {string}', (key, audioId) => {
    cy.contains('.cgdp-pdq-pronunciation', key).should('be.visible');
    cy.get('.cgdp-pdq-pronunciation audio').should('have.attr', 'data-pdq-audio-id', audioId);
    cy.get('.cgdp-pdq-pronunciation [data-pdq-audio-trigger]').should('be.visible');
});

And('DIS single drug brand is {string} with FDA label {string}', (brand, url) => {
    cy.contains('.cgdp-field-us-brand-name', brand).should('be.visible');
    cy.get('.cgdp-field-fda-information-url a').should('be.visible').and('have.attr', 'href', url);
    cy.get('.cgdp-field-drugs-in-combination').should('not.exist');
});

And('DIS drugs in combination read {string}', (drugs) => {
    cy.contains('.cgdp-field-drugs-in-combination', drugs).should('be.visible');
    cy.get('.cgdp-field-us-brand-name, .cgdp-field-fda-information-url').should('not.exist');
});

And('DIS displayed date is {string} {string}', (label, date) => {
    cy.contains('.cgdp-document-dates li', label).should('contain.text', date).and('be.visible');
});

And('DIS public use text links to {string}', (url) => {
    cy.contains('.cgdp-public-use a', 'Reuse of NCI Information')
        .should('be.visible').and('have.attr', 'href', url);
});
