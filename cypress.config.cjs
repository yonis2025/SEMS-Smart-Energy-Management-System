const { defineConfig } = require("cypress");
module.exports = defineConfig({
  video: true,
  viewportWidth: 1440,
  viewportHeight: 900,
  screenshotsFolder: "cypress/screenshots",
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "http://localhost:3000",
    defaultCommandTimeout: 15000,
    supportFile: false
  }
});
