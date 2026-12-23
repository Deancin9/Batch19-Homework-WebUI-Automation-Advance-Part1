const assert = require('assert');
const { By, until } = require('selenium-webdriver');
const { buildDriver, saveScreenshot } = require('../driver');

const URL = 'https://belajar-bareng.onrender.com/';
const VALID = { username: 'belajarbareng', password: 'belajarbareng' };

const usernameInput = By.xpath('(//input)[1]');
const passwordInput = By.xpath('(//input)[2]');
const signInButton = By.xpath('//button[normalize-space()="Sign in"]');
const loginTitle = By.xpath('//*[normalize-space(text())="Sing In" or normalize-space(text())="Sign In"]');

describe('Login Belajar Bareng', function () {
  let driver;

  async function login(username, password) {
    await driver.findElement(usernameInput).sendKeys(username);
    await driver.findElement(passwordInput).sendKeys(password);
    await driver.findElement(signInButton).click();
  }

  async function assertLoginFailed() {
    await driver.sleep(3000); // beri waktu server merespons
    try {
      await driver.switchTo().alert().accept(); // jika error muncul sebagai alert
    } catch (e) {
      if (e.name !== 'NoSuchAlertError') throw e;
    }
    const titles = await driver.findElements(loginTitle);
    assert.ok(titles.length > 0, 'Seharusnya tetap di halaman login');
  }

  before(async function () {
    driver = await buildDriver();
    // server onrender bisa "tidur", tunggu sampai bangun
    await driver.get(URL);
    await driver.wait(until.elementLocated(signInButton), 90000);
  });

  beforeEach(async function () {
    await driver.get(URL);
    await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
    await driver.manage().deleteAllCookies();
    await driver.navigate().refresh();
    await driver.wait(until.elementLocated(signInButton), 30000);
  });

  afterEach(async function () {
    if (this.currentTest.state === 'failed') {
      await saveScreenshot(driver, this.currentTest.title);
    }
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('[Sanity] berhasil login dengan data valid', async function () {
    await login(VALID.username, VALID.password);
    await driver.wait(
      async () => (await driver.findElements(loginTitle)).length === 0,
      20000,
      'Masih di halaman login'
    );
  });

  it('[Regression] gagal login dengan password salah', async function () {
    await login(VALID.username, 'passwordsalah');
    await assertLoginFailed();
  });

  it('[Regression] gagal login dengan username salah', async function () {
    await login('usersalah', VALID.password);
    await assertLoginFailed();
  });

  it('[Regression] gagal login dengan username kosong', async function () {
    await login('', VALID.password);
    await assertLoginFailed();
  });

  it('[Regression] gagal login dengan password kosong', async function () {
    await login(VALID.username, '');
    await assertLoginFailed();
  });

  it('[Regression] gagal login dengan semua field kosong', async function () {
    await login('', '');
    await assertLoginFailed();
  });
});
