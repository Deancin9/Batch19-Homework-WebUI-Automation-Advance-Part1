const fs = require('fs');
const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

// BROWSER=firefox|MicrosoftEdge untuk cross-browser, HEADLESS=true untuk headless (Chrome)
async function buildDriver() {
  const browser = process.env.BROWSER || 'chrome';
  const options = new chrome.Options();
  options.addArguments('--window-size=1366,768');
  // matikan popup password Chrome yang bisa menghalangi test
  options.setUserPreferences({
    credentials_enable_service: false,
    'profile.password_manager_leak_detection': false,
  });
  if (process.env.HEADLESS === 'true') options.addArguments('--headless=new');
  return new Builder().forBrowser(browser).setChromeOptions(options).build();
}

async function saveScreenshot(driver, title) {
  fs.mkdirSync('screenshots', { recursive: true });
  const name = title.replace(/[^a-z0-9]+/gi, '_');
  fs.writeFileSync(`screenshots/${name}.png`, await driver.takeScreenshot(), 'base64');
}

module.exports = { buildDriver, saveScreenshot };
