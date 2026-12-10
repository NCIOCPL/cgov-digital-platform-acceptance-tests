export function cmsFixtureImageName(name) {
    if (name === 'Automated Test Image' || name === 'NCIDS Image') {
        return `${name}-${Cypress.env('randomStr')}`;
    }
    return name;
}
