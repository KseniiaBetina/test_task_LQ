// test/specs/checkout.valid.spec.js
import { browser, $, $$, expect } from '@wdio/globals'

const BASE_URL = 'https://www.saucedemo.com/'
const sel = {
  username: '#user-name',
  password: '#password',
  loginBtn: '#login-button',
  title: '[data-test="title"]',

  // inventory
  inventoryItem: '.inventory_item',
  inventoryItemName: '[data-test="inventory-item-name"]',
  inventoryItemPrice: '[data-test="inventory-item-price"]',
  addToCartBtn: 'button[data-test^="add-to-cart"]',

  // header/cart
  cartLink: '[data-test="shopping-cart-link"]',
  cartBadge: '[data-test="shopping-cart-badge"]',

  // cart page
  cartContents: '[data-test="cart-contents-container"]',
  checkoutBtn: '[data-test="checkout"]',

  // checkout step one
  firstName: '[data-test="firstName"]',
  lastName:  '[data-test="lastName"]',
  postal:    '[data-test="postalCode"]',
  continue:  '[data-test="continue"]',

  // checkout overview
  overviewListItemName: '[data-test="inventory-item-name"]',
  overviewSubtotal:     '[data-test="subtotal-label"]',
  finish:               '[data-test="finish"]',

  // checkout complete
  completeHeader: '[data-test="complete-header"]',
  backHome:       '[data-test="back-to-products"]',
}

describe('Valid checkout flow', () => {
  it('0008 — Valid Checkout', async () => {
    await browser.url(BASE_URL)
    await browser.setWindowSize(1280, 900)

    // 1-2. Login with valid creds and land on inventory page
    await $(sel.username).setValue('standard_user')
    // пароль має показуватись крапками — перевіримо type="password"
    await $(sel.password).setValue('secret_sauce')
    const pwdType = await $(sel.password).getAttribute('type')
    expect(pwdType).toBe('password')

    await $(sel.loginBtn).click()
    const titleEl = await $(sel.title)
    await titleEl.waitForDisplayed({ timeout: 10000 })
    const titleText = await titleEl.getText()
    expect(titleText).toContain('Products')

    // 3. Add any product to cart (візьмемо перший на сторінці)
    const items = await $$(sel.inventoryItem)
    expect(items.length).toBeGreaterThan(0)

    const firstItem = items[0]
    const firstItemName = await firstItem.$(sel.inventoryItemName).getText()
    const firstItemPriceText = await firstItem.$(sel.inventoryItemPrice).getText()
    const firstItemPrice = parseAmount(firstItemPriceText)

    // натискаємо "Add to cart"
    const addBtn = await firstItem.$(sel.addToCartBtn)
    await addBtn.scrollIntoView({ block: 'center', inline: 'nearest' })
    await addBtn.click()

    // очікуємо бейдж 1
    const badge = await $(sel.cartBadge)
    await badge.waitForDisplayed({ timeout: 5000 })
    expect(await badge.getText()).toBe('1')

    // 4. Переходимо в кошик
    await $(sel.cartLink).click()
    await $(sel.cartContents).waitForDisplayed({ timeout: 10000 })
    expect(await $(sel.title).getText()).toContain('Your Cart')

    // товар у кошику відповідає доданому
    const cartItemName = await $(sel.overviewListItemName).getText()
    expect(cartItemName).toBe(firstItemName)

    // 5. Checkout
    await $(sel.checkoutBtn).click()
    // форма степ 1
    expect(await $(sel.title).getText()).toContain('Checkout')

    // 6-8. Заповнити форму
    await $(sel.firstName).setValue('Kseniia')
    await $(sel.lastName).setValue('Betina')
    await $(sel.postal).setValue('04214')

    // 9. Continue -> Overview; перевіряємо товари і суму
    await $(sel.continue).click()
    const overviewTitle = await $(sel.title).getText()
    expect(overviewTitle).toContain('Overview')

    // товар зберігся
    const overviewItemName = await $(sel.overviewListItemName).getText()
    expect(overviewItemName).toBe(firstItemName)

    // "Item total" == ціна товарів зі кроку 3 (беремо без податків)
    const subtotalText = await $(sel.overviewSubtotal).getText() // "Item total: $29.99"
    const subtotal = parseAmount(subtotalText)
    expect(subtotal).toBeCloseTo(firstItemPrice, 2)

    // 10. Finish -> сторінка підтвердження
    await $(sel.finish).click()
    const completeHeader = await $(sel.completeHeader).getText()
    expect(completeHeader).toContain('Thank you for your order!')

    // 11. Back Home -> інвентар, кошик порожній
    await $(sel.backHome).click()
    expect(await $(sel.title).getText()).toContain('Products')

    // є товари на сторінці
    expect((await $$(sel.inventoryItem)).length).toBeGreaterThan(0)

    // бейдж кошика відсутній (або прихований)
    const badgeExists = await $(sel.cartBadge).isExisting()
    if (badgeExists) {
      const displayed = await $(sel.cartBadge).isDisplayed()
      expect(displayed).toBe(false)
    } else {
      expect(badgeExists).toBe(false)
    }
  })
})

// ---- helpers ----
function parseAmount (text) {
  // дістаємо перше число з рядка, напр. "$29.99" або "Item total: $29.99"
  const match = String(text).match(/-?\d+(\.\d+)?/)
  return match ? parseFloat(match[0]) : NaN
}
