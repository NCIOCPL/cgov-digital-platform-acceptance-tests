import { When } from 'cypress-cucumber-preprocessor/steps';
import { cmsFixtureImageName } from '../../../../utils/cmsFixtureImageName.js';

const fixturePath = (slug) => `${Cypress.env('test_site_section')}/${slug}-${Cypress.env('randomStr')}`;
const confirmDelete = '.ui-dialog-buttonset button, input[value="Delete"]';

function archivePage() {
    cy.get('a[data-label="Review"], a[data-label="Published"], a[data-label="Archive Requested"]')
        .then(($status) => {
            if ($status.is('[data-label="Review"]')) {
                cy.get('a[data-label="Review"]').click();
                cy.get('input[value="Publish"]').click();
            }
            if (!$status.is('[data-label="Archive Requested"]')) {
                cy.get('a[data-label="Published"]').click();
                cy.get('input[value="Request Archive"]').click();
            }
        });
    cy.get('a[data-label="Archive Requested"]').click();
    cy.get('input[value="Approve Archive Request"]').click();
    cy.get('a[data-label="Archived"]').should('be.visible');
}

When('user removes the shared page {string} with URL {string} if present', (title, slug) => {
    const href = fixturePath(slug);
    const listing = `/admin/content?title=${encodeURIComponent(title)}`;
    const titleLink = `td.views-field-title > a[href="${href}"]`;

    cy.visit(listing);
    cy.get('body').then(($body) => {
        const $link = $body.find(titleLink);
        if (!$link.length) return;
        expect($link).to.have.length(1);

        const editLink = $link.closest('tr').find('a[href*="/edit"]').attr('href');
        expect(editLink, 'edit URL for the shared page').to.match(/^\/node\/\d+\/edit(?:\?|$)/);
        cy.visit(editLink);
        cy.get('body').then(($editPage) => {
            if ($editPage.find('#edit-delete').length) return;
            cy.visit(href);
            archivePage();
            cy.visit(editLink);
        });
        cy.get('#edit-delete').click();
        cy.get(confirmDelete).filter(':visible').first().click();
        cy.contains('has been deleted').should('be.visible');
        cy.visit(listing);
        cy.get(titleLink).should('not.exist');
    });
});

function removeMedia(name, findMedia) {
    const listing = `/admin/content/media?name=${encodeURIComponent(name)}`;
    cy.visit(listing);
    cy.get('body').then(($body) => {
        const $link = findMedia($body);
        if (!$link.length) return;
        expect($link).to.have.length(1);

        cy.wrap($link).closest('tr').find('input.form-checkbox').check();
        cy.get('select[name="action"]').select('Delete media');
        cy.get('input[value="Apply to selected items"]').first().click();
        cy.contains('h1', 'Are you sure you want to delete this media item?').should('be.visible');
        cy.get('input[value="Delete"]').click();
        cy.contains('[role="contentinfo"]', /Deleted [1-9]\d* items?\./).should('be.visible');
        cy.visit(listing);
        cy.get('body').should(($listing) => expect(findMedia($listing)).to.have.length(0));
    });
}

When('user removes the shared file {string} with URL {string} if present', (name, slug) => {
    const href = fixturePath(slug);
    removeMedia(name, ($body) => $body.find(`td.views-field-name > a[href="${href}"]`));
});

When('user removes the shared image {string} if present', (name) => {
    const fixtureName = cmsFixtureImageName(name);
    removeMedia(fixtureName, ($body) => $body.find('td.views-field-name > a')
        .filter((_, link) => link.textContent.trim() === fixtureName));
});
