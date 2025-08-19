import { expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'
import InventoryPage from '../pageobjects/inventory.page.js'

describe('Sorting on Saucedemo (inventory page)', () => {
    before(async () => {
        // логін один раз перед всіма перевірками
        await LoginPage.open()
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')
        await LoginPage.login('standard_user', 'secret_sauce')
        await expect(browser).toHaveUrl('https://www.saucedemo.com/inventory.html')
        await expect(InventoryPage.inventoryContainer).toBeExisting()
        await expect(InventoryPage.titleProducts).toHaveText('Products')
    })

    it('0006 — Name (A to Z)', async () => {
        await InventoryPage.sortBy('az')
        await expect(InventoryPage.activeSortOption).toHaveText('Name (A to Z)')

        const names = await InventoryPage.getItemNames()
        const expected = [...names].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
        expect(names).toEqual(expected)
    })

    it('0006 — Name (Z to A)', async () => {
        await InventoryPage.sortBy('za')
        await expect(InventoryPage.activeSortOption).toHaveText('Name (Z to A)')

        const names = await InventoryPage.getItemNames()
        const expected = [...names].sort((a, b) => b.localeCompare(a, undefined, { sensitivity: 'base' }))
        expect(names).toEqual(expected)
    })

    it('0006 — Price (low to high)', async () => {
        await InventoryPage.sortBy('lohi')
        await expect(InventoryPage.activeSortOption).toHaveText('Price (low to high)')

        const prices = await InventoryPage.getItemPrices()
        const expected = [...prices].sort((a, b) => a - b)
        expect(prices).toEqual(expected)
    })

    it('0006 — Price (high to low)', async () => {
        await InventoryPage.sortBy('hilo')
        await expect(InventoryPage.activeSortOption).toHaveText('Price (high to low)')

        const prices = await InventoryPage.getItemPrices()
        const expected = [...prices].sort((a, b) => b - a)
        expect(prices).toEqual(expected)
    })
})
