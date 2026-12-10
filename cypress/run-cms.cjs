const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { dirname, join, relative, resolve, sep } = require('node:path');
const { sync: globSync } = require('glob');

const setup = 'cypress/e2e/CMS/$ACreationOfTestResources.feature';
const cleanup = 'cypress/e2e/CMS/WYSIWYG/$ZCleanUpTestContent.feature';
const cypressPackage = require('cypress/package.json');
const cypress = join(dirname(require.resolve('cypress/package.json')), cypressPackage.bin.cypress);
const args = process.argv.slice(2);
const specIndex = args.findIndex((arg) => arg === '--spec' || arg === '-s' || arg.startsWith('--spec='));
let specPattern = 'cypress/e2e/CMS/**/*.feature';

if (specIndex !== -1) {
    const option = args[specIndex];
    specPattern = option.includes('=') ? option.split('=', 2)[1] : args[specIndex + 1];
    if (!specPattern || specPattern.startsWith('-')) {
        throw new Error('Specify a Cypress feature path or glob after --spec.');
    }
    args.splice(specIndex, option.includes('=') ? 1 : 2);
}

const specs = [...new Set(specPattern.split(',')
    .flatMap((pattern) => globSync(pattern.trim().replaceAll('\\', '/'), { nodir: true }))
    .map((spec) => relative(process.cwd(), resolve(spec)).split(sep).join('/')))].sort();
if (!specs.length) {
    throw new Error(`No Cypress specs matched ${specPattern}.`);
}

const env = {
    ...process.env,
    CYPRESS_randomStr: process.env.CYPRESS_randomStr || randomBytes(3).toString('hex'),
};

function run(specs, preserveAssets = false) {
    const runEnv = { ...env };
    if (preserveAssets) {
        runEnv.CYPRESS_trashAssetsBeforeRuns = 'false';
        delete runEnv.CMS_CROP_BROWSER_LOG;
    }
    const result = spawnSync(process.execPath, [cypress, 'run', ...args, '--spec', specs.join(',')], {
        env: runEnv,
        stdio: 'inherit',
    });
    if (result.error) console.error(result.error.message);
    return result.status ?? 1;
}

const featureSpecs = specs.filter((spec) => spec !== setup && spec !== cleanup);
if (!featureSpecs.length) {
    process.exitCode = run(specs);
} else {
    const setupStatus = run([setup]);
    if (setupStatus) console.error('CMS fixture setup failed. Continuing to fixture cleanup.');
    const testStatus = setupStatus || run(featureSpecs, true);
    const cleanupStatus = run([cleanup], true);
    process.exitCode = testStatus || cleanupStatus;
}
