
/// <reference types="Cypress" />
import { And } from 'cypress-cucumber-preprocessor/steps';
import { cmsFixtureImageName } from '../../../utils/cmsFixtureImageName.js';

let cropDiagnostics;

afterEach(function () {
    if (cropDiagnostics && this.currentTest.state === 'failed') {
        cy.task('logCmsCropDiagnostics', cropDiagnostics);
    }
    cropDiagnostics = undefined;
});

And('user clicks on Image content type', () => {
    cy.get("dl.admin-list a[href='/media/add/cgov_image']").click();
});

And('user uploads test {string} image {string}', (imageType, fileName) => {
    if (imageType === "main")
    {cy.get('input#edit-field-media-image-0-upload').selectFile(`cypress/fixtures/${fileName}`);}

    else if (imageType === "feature")
    {cy.get('input#edit-field-override-img-featured-0-upload').selectFile(`cypress/fixtures/${fileName}`);}

    else if (imageType === "thumbnail")
    {cy.get('input#edit-field-override-img-thumbnail-0-upload').selectFile(`cypress/fixtures/${fileName}`);}

    else if (imageType === "social media")
    {cy.get('input#edit-field-override-img-social-media-0-upload').selectFile(`cypress/fixtures/${fileName}`);}

    else if (imageType === "panoramic")
    {cy.get('input#edit-field-override-img-panoramic-0-upload').selectFile(`cypress/fixtures/${fileName}`);}

       
})

And('user selects {string} option from {string} dropdown', (dropdown, section) => {
    cy.get(`.placeholder:contains("${section}")`).parent().find(`input[value="${dropdown}"]`).click({ force: true })
})

And('user clicks on CROP IMAGE button', () => {
    cy.get(`summary:contains('Crop image')`).click({ force: true })
})

And('user sets the following crops', (dataTable) => {
    const diagnostics = { browserErrors: [], requests: [] };
    cropDiagnostics = diagnostics;
    cy.intercept('GET', '**/styles/crop_*/**', (request) => {
        const entry = { path: new URL(request.url).pathname, status: null };
        diagnostics.requests.push(entry);
        request.on('after:response', (response) => { entry.status = response.statusCode; });
    });
    cy.window().then((win) => {
        win.addEventListener('error', (event) => {
            const path = event.filename && new URL(event.filename, win.location.href).pathname;
            diagnostics.browserErrors.push({ message: event.message, path, line: event.lineno });
        });
    });
    for (let { crop, cropcase, locator } of dataTable.hashes()) {
        cy.get(locator).should('contain.text', crop).click({ force: true });
        const wrapper = `div.crop-preview-wrapper[id="${cropcase}"]`;
        // Drupal initializes this widget once the preview enters the viewport.
        cy.get(wrapper).scrollIntoView({ offset: { top: -120, left: 0 } });
        cy.get(wrapper).find('img[data-drupal-iwc="image"]').should(($image) => {
            expect($image[0].naturalWidth, `${crop} crop preview width`).to.be.greaterThan(0);
        });
        cy.get(wrapper).find('span.cropper-face').should('be.visible').click({ force: true });
        cy.get(wrapper).find('input[data-drupal-iwc-value="applied"]').should('have.value', '1');
    }
});

And('the shared image {string} exists in the CMS', (name) => {
    const fixtureName = cmsFixtureImageName(name);
    cy.location('pathname').should('not.include', '/media/add/');
    cy.visit(`/admin/content/media?name=${encodeURIComponent(fixtureName)}`);
    cy.contains('td.views-field-name a', fixtureName).should('have.text', fixtureName);
});

And('the shared file {string} is published in the CMS', (slug) => {
    const href = `${Cypress.env('test_site_section')}/${slug}-${Cypress.env('randomStr')}`;
    cy.location('pathname').should('not.match', /\/media\/\d+\/edit$/);
    cy.visit('/admin/content/media?name=Test%20File%20for%20Related%20Resources');
    cy.get(`a[href="${href}"]`).closest('tr').find('td.views-field-status')
        .should(($status) => expect($status.text().trim()).to.equal('Published'));
});

    And('user selects {string} Promotional Image from the list of images', (name) => {
        cy.get('summary:contains("Promotional Image")').first().click()
        cy.get('input[name="field_image_promotional_entity_browser_entity_browser"]').click({ force: true })
        cy.getIframeBody('iframe.entity-browser-modal-iframe').find('input#edit-name').type(cmsFixtureImageName(name))
        cy.getIframeBody('iframe.entity-browser-modal-iframe').find('input[id*="edit-submit-cgov-image-media-browser"]').click()
        cy.wait(1500)
        cy.getIframeBody('iframe.entity-browser-modal-iframe').find("input.form-checkbox").eq(0).click()
        cy.wait(1500)
        cy.getIframeBody('iframe.entity-browser-modal-iframe').find("input[id='edit-submit'][value='Select image']").click()
    });

    And('user uploads NCIDS image overrides as follows', (dataTable) => {
        for (const { fileName, type } of dataTable.hashes()) {
            cy.fixture(fileName, { encoding: null }).as('fixture')
            cy.get(`input[type="file"][name*="${type}"]`).selectFile('@fixture')
            cy.get('.throbber', { timeout: 40000 }).should('not.exist')
            cy.wait(3000)
        }
    });
