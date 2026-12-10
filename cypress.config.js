const { defineConfig } = require('cypress')

let sharedData = {};

module.exports = defineConfig({
  video: false,
  viewportWidth: 1025,
  viewportHeight: 600,
  retries: {
    runMode: 1,
    openMode: 0,
  },
  chromeWebSecurity: true,
  env: {
    trackingServer: ['2o7.net', 'metrics.cancer.gov'],
    admin_username: 'admin',
    admin_password: '',
    test_site_section: '/about-cancer/understanding',
    front_end_base_url: 'https://www-dev-ac.cancer.gov',
    ocpl_username: 'ocpl-test',
    ocpl_password: '',
    randomStr: createRandomStr(),
    tempImg: '',
    tempVar1: '',
    tempVar2: '',
    tempVar3: ''
  },
  defaultCommandTimeout: 10000,
  e2e: {
    specPattern: 'cypress/e2e/**/*.feature',
    baseUrl: 'https://www-dev-ac.cancer.gov',

    // Pre-Cypress setup.
    setupNodeEvents(on, config) {
       on('task', {
        setSharedValue({ key, value }) {
          sharedData[key] = value;
          return null;
        },
        getSharedValue(key) {
          return sharedData[key] || null;
        }
      });
      // Allow cypress.env.json to set the CMS URL while preserving CLI and CI overrides.
      const baseUrlSource = config.resolved?.baseUrl?.from;
      if (config.env.baseUrl && (baseUrlSource === 'config' || baseUrlSource === 'default')) {
        config.baseUrl = config.env.baseUrl;
      }
      config.baseUrl = config.baseUrl.trim().replace(/\/+$/, '');

      if (config.env.front_end_base_url) {
        config.env.front_end_base_url = config.env.front_end_base_url.trim().replace(/\/+$/, '');
      }

      // Delegate further configuration to plugin initialization.
      require('./cypress/plugins/index.js')(on, config);
      return config;
    },
  },
});

function createRandomStr() {
  var result = '';
  var characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
  var charactersLength = characters.length;
  for (var i = 0; i < 5; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}
