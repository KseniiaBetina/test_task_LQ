// test/specs/checkout.empty.spec.js
import { browser, $, $$, expect } from '@wdio/globals'

const BASE_URL = 'https://www.saucedemo.com/'

const sel = {
  // login
  username: '#user-name',
  password: '#password',
  loginBtn: '#login-button',

  // header / title
  title: '[data-test="title"]',

  // menu
  menuBtn: '#react-burger-menu-btn',
  resetLink: '[data-test="reset-sidebar-link"]',
  closeMenuBtn: '#react-burger-cross-btn',

  // cart
  cartLink: '[data-test="shopping-cart-link"]',
  cartList: '[data-test="cart-list"]',
  cartItem: '[data-test="inventory-item"]',
  checkoutBtn: '[data-test="checkout"]',

  // checkout (не повинно з’являтися для порожнього кошика)
  checkoutInfoContainer: '[data-test="checkout-info-container"]',
}

describe('Checkout without products', () => {
  it('0009 — Checkout without products (expected fail: BUG)', async () => {
    // Логін
    await browser.url(BASE_URL)
    await browser.setWindowSize(1280, 900)
    await $(sel.username).setValue('standard_user')
    await $(sel.password).setValue('secret_sauce')
    await $(sel.loginBtn).click()

    await $(sel.title).waitForDisplayed({ timeout: 10000 })
    expect(await $(sel.title).getText()).toContain('Products')

    // Скидаємо стан, щоб кошик гарантовано був порожній
    await $(sel.menuBtn).click()
    await $(sel.resetLink).click()
    if (await $(sel.closeMenuBtn).isExisting()) {
      await $(sel.closeMenuBtn).click()
    }

    // Йдемо в кошик — товарів не має бути
    await $(sel.cartLink).click()
    await $(sel.cartList).waitForDisplayed({ timeout: 10000 })
    expect(await $(sel.title).getText()).toContain('Your Cart')

    const itemsInCart = await $$(sel.cartItem)
    expect(itemsInCart.length).toBe(0)

    // Пробуємо оформити замовлення
    await $(sel.checkoutBtn).click()

    const currentUrl = await browser.getUrl()

    // Якщо нас все ж перевело на checkout — кидаємо явну помилку з описом дефекту
    if (currentUrl.includes('/checkout-')) {
      const pageTitle = (await $(sel.title).isExisting())
        ? await $(sel.title).getText()
        : ''
      throw new Error(
        `BUG: Порожній кошик дозволяє перейти на Checkout (${currentUrl}). ` +
        `Очікувалось залишитись на Cart і побачити "Cart is empty". Поточний title: "${pageTitle}".`
      )
    }

    // Якщо поведінку виправлять:
    expect(currentUrl).toContain('/cart.html')
    const errorVisible = await $('//*[contains(text(), "Cart is empty")]').isExisting()
    expect(errorVisible).toBe(true)

    const checkoutInfoExists = await $(sel.checkoutInfoContainer).isExisting()
    expect(checkoutInfoExists).toBe(false)
  })
})
