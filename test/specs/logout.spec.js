import { expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'
import InventoryPage from '../pageobjects/inventory.page.js'

describe('Logout flow on Saucedemo', () => {
    it('0004 — Logout', async () => {
        // 1) пароль прихований на формі логіну
        await LoginPage.open()
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')

        // 2) логін з валідними даними
        await LoginPage.login('standard_user', 'secret_sauce')
        await expect(browser).toHaveUrl('https://www.saucedemo.com/inventory.html')
        await expect(InventoryPage.inventoryContainer).toBeExisting()
        await expect(InventoryPage.cartContainer).toBeExisting()
        await expect(InventoryPage.titleProducts).toHaveText('Products')

        // 3) клікаємо по "Burger" — меню розкрите, 4 айтеми видимі
        await InventoryPage.openMenu()
        const items = await InventoryPage.menuItems
        expect(items.length).toBe(4)
        for (const item of items) {
            await expect(item).toBeDisplayed()
        }

        // 4) клікаємо "Logout" — повертаємось на сторінку логіну, поля порожні
        await InventoryPage.menuLogout.click()
        await expect(browser).toHaveUrl('https://www.saucedemo.com/')
        await expect(LoginPage.container).toBeExisting()

        const userVal = await LoginPage.inputUsername.getValue()
        const passVal = await LoginPage.inputPassword.getValue()
        expect(userVal).toBe('')
        expect(passVal).toBe('')

        // і, звісно, інпут пароля все ще type="password"
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')
    })
})
