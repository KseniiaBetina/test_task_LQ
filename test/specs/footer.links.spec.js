// test/specs/footer.links.spec.js
import { browser, $, expect } from '@wdio/globals'

const BASE_URL = 'https://www.saucedemo.com/'
const sel = {
  username: '#user-name',
  password: '#password',
  loginBtn: '#login-button',
  inventoryTitle: '[data-test="title"]',
  footer: '[data-test="footer"]',
  twitter: '[data-test="social-twitter"]',
  facebook: '[data-test="social-facebook"]',
  linkedin: '[data-test="social-linkedin"]',
}

describe('Footer social links', () => {
  before(async () => {
    await browser.url(BASE_URL)
    await browser.setWindowSize(1280, 900)

    // Логін з валідними даними
    await $(sel.username).setValue('standard_user')
    await $(sel.password).setValue('secret_sauce')
    await $(sel.loginBtn).click()

    // Переконуємось, що ми на інвентарі
    const titleEl = await $(sel.inventoryTitle)
    await titleEl.waitForDisplayed({ timeout: 10000 })
    const titleText = await titleEl.getText()
    expect(titleText).toContain('Products')
  })

  it('0007 — Twitter opens in a new tab', async () => {
    await scrollFooterIntoView()
    await clickAndAssertNewTab(sel.twitter, ['x.com', 'twitter.com'])
  })

  it('0007 — Facebook opens in a new tab', async () => {
    await scrollFooterIntoView()
    await clickAndAssertNewTab(sel.facebook, ['facebook.com'])
  })

  it('0007 — LinkedIn opens in a new tab', async () => {
    await scrollFooterIntoView()
    await clickAndAssertNewTab(sel.linkedin, ['linkedin.com'])
  })
})

/**
 * Скролимо футер у видиму область, щоб іконки були клікабельні.
 */
async function scrollFooterIntoView () {
  const footer = await $(sel.footer)
  await footer.scrollIntoView({ block: 'start', inline: 'nearest' })
  await footer.waitForDisplayed({ timeout: 5000 })
}

/**
 * Клік по соціальному лінку -> чекаємо нову вкладку -> перевіряємо URL -> закриваємо вкладку.
 *
 * @param {string} linkSelector
 * @param {string[]} expectedUrlParts
 */
async function clickAndAssertNewTab (linkSelector, expectedUrlParts) {
  const link = await $(linkSelector)
  await link.waitForExist({ timeout: 5000 })
  await link.scrollIntoView({ block: 'center', inline: 'nearest' })

  const beforeHandles = await browser.getWindowHandles()
  await link.click()

  // Чекаємо появу нової вкладки
  await browser.waitUntil(
    async () => (await browser.getWindowHandles()).length > beforeHandles.length,
    { timeout: 10000, timeoutMsg: 'New tab did not open' }
  )

  const afterHandles = await browser.getWindowHandles()
  const newHandle = afterHandles.find(h => !beforeHandles.includes(h))
  if (!newHandle) throw new Error('Could not find new window handle after click')

  await browser.switchToWindow(newHandle)

  // Чекаємо, поки URL завантажиться і відповідатиме очікуванню
  await browser.waitUntil(async () => {
    const currentUrl = await browser.getUrl()
    return currentUrl !== 'about:blank' && expectedUrlParts.some(p => currentUrl.includes(p))
  }, { timeout: 10000, timeoutMsg: 'Opened URL did not match expected hosts' })

  // Закриваємо вкладку і повертаємось назад
  await browser.closeWindow()
  const backHandle = (await browser.getWindowHandles())[0]
  await browser.switchToWindow(backHandle)
}
