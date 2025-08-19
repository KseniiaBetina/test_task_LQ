import { expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'
import InventoryPage from '../pageobjects/inventory.page.js'
import CartPage from '../pageobjects/cart.page.js'

describe('Cart persistence after logout/login', () => {
    it('0005 — Saving the cart after logout', async () => {
        // 1) пароль прихований на формі логіну
        await LoginPage.open()
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')

        // 2) логін з валідними даними
        await LoginPage.login('standard_user', 'secret_sauce')

        // 3) користувач на inventory page
        await expect(browser).toHaveUrl('https://www.saucedemo.com/inventory.html')
        await expect(InventoryPage.inventoryContainer).toBeExisting()
        await expect(InventoryPage.titleProducts).toHaveText('Products')

        // 4) додаємо товар у кошик (бекпек)
        await InventoryPage.addBackpackBtn.click()
        await expect(InventoryPage.cartBadge).toBeDisplayed()
        await expect(InventoryPage.cartBadge).toHaveText('1')

        // 5) відкриваємо бургер — 4 айтеми
        await InventoryPage.openMenu()
        const items = await InventoryPage.menuItems
        expect(items.length).toBe(4)
        for (const item of items) {
            await expect(item).toBeDisplayed()
        }

        // 6) Logout → повернення на логін, поля порожні
        await InventoryPage.menuLogout.click()
        await expect(browser).toHaveUrl('https://www.saucedemo.com/')
        await expect(LoginPage.container).toBeExisting()
        expect(await LoginPage.inputUsername.getValue()).toBe('')
        expect(await LoginPage.inputPassword.getValue()).toBe('')
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')

        // 7) Логінимось знову тими ж валідними даними
        await LoginPage.login('standard_user', 'secret_sauce')
        await expect(browser).toHaveUrl('https://www.saucedemo.com/inventory.html')
        await expect(InventoryPage.inventoryContainer).toBeExisting()
        await expect(InventoryPage.cartContainer).toBeExisting()

        // Перевіряємо, що бейдж кошика показує "1"
        await expect(InventoryPage.cartBadge).toBeDisplayed()
        await expect(InventoryPage.cartBadge).toHaveText('1')

        // 8) Переходимо в кошик і перевіряємо, що товар той самий
        await InventoryPage.cartLink.click()
        await expect(CartPage.title).toHaveText('Your Cart')
        await expect(CartPage.container).toBeExisting()

        // Замість Promise.all — беремо перший товар напряму
        const firstItemNameEl = await CartPage.firstItemName
        await expect(firstItemNameEl).toHaveText('Sauce Labs Backpack')

        const firstItemQtyEl = await CartPage.firstItemQty
        await expect(firstItemQtyEl).toHaveText('1')
    })
})
