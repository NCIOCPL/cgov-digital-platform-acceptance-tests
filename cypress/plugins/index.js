// ***********************************************************
// This example plugins/index.js can be used to load plugins
//
// You can change the location of this file or turn off loading
// the plugins file with the 'pluginsFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/plugins-guide
// ***********************************************************

// This function is called when a project is opened or re-opened (e.g. due to
// the project's config changing)
const cucumber = require('cypress-cucumber-preprocessor').default;
const { rmdir } = require('fs')
const { resolve } = require('node:path');

module.exports = (on, config) => {
  // `on` is used to hook into various events Cypress emits
  // `config` is the resolved Cypress config
  on('file:preprocessor', cucumber())
  const browserLog = process.env.CMS_CROP_BROWSER_LOG;
  if (browserLog) {
    on('before:browser:launch', (browser, launchOptions) => {
      if (browser.name === 'chrome') {
        launchOptions.args.push('--enable-logging', '--log-level=0', `--log-file=${resolve(browserLog)}`);
      }
      return launchOptions;
    });
  }
  on('task', {
    logCmsCropDiagnostics(diagnostics) {
        console.error('CMS image crop diagnostics:', JSON.stringify(diagnostics, null, 2));
        return null;
    },
    deleteFolder(folderName) {
        return new Promise((resolve, reject) => {
            rmdir(folderName, { maxRetries: 10, recursive: true }, (err) => {
                if (err) {
                    console.error(err)

                    return reject(err)
                }

                resolve(null)
            })
        })
    },
})
}



