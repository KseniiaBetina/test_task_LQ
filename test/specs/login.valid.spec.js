import { expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'
import InventoryPage from '../pageobjects/inventory.page.js'

describe('Login on Saucedemo — valid credentials', () => {
    it('0001 — Valid Login', async () => {
        await LoginPage.open()

        // пароль має бути прихований (type=password)
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')

        // логін з валідними даними
        await LoginPage.login('standard_user', 'secret_sauce')

        // перевірки після логіну
        await expect(browser).toHaveUrl('https://www.saucedemo.com/inventory.html')
        await expect(InventoryPage.inventoryContainer).toBeExisting()
        await expect(InventoryPage.cartContainer).toBeExisting()
        await expect(InventoryPage.titleProducts).toHaveText('Products')
    })
})
