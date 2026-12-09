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
const { appendFailureSummary } = require('./summary')

module.exports = (on, config) => {
  // `on` is used to hook into various events Cypress emits
  // `config` is the resolved Cypress config
  on('file:preprocessor', cucumber())
  on('after:run', (results) => {
    appendFailureSummary(results, process.env.TEST_SUITE, process.env.TEST_TARGETS?.split(',') || config.baseUrl)
  })
  on('task', {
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
