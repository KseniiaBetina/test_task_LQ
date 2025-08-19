import { expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'

describe('Login on Saucedemo — invalid username', () => {
    it('0003 — Login with invalid login', async () => {
        await LoginPage.open()

        // 1) пароль має бути прихованим
        await expect(LoginPage.inputPassword).toHaveAttribute('type', 'password')

        // 2) НЕвалідний логін + валідний пароль
        await LoginPage.inputUsername.setValue('standarD_user') // або будь-яке випадкове значення
        await LoginPage.inputPassword.setValue('secret_sauce')
        await LoginPage.btnLogin.click()

        // 3) не перейшли на inventory.html
        await expect(browser).toHaveUrl(expect.not.stringContaining('/inventory.html'))

        // 4) досі на сторінці логіну
        await expect(LoginPage.container).toBeExisting()

        // 5) помилка існує і містить очікуваний текст
        await expect(LoginPage.errorMessage).toBeExisting()
        await expect(LoginPage.errorMessage).toHaveText(
            expect.stringContaining('Epic sadface: Username and password do not match any user in this service')
        )

        // 6) дві іконки "X"
        const icons = await LoginPage.errorIcons
        expect(icons.length).toBe(2)
        for (const icon of icons) {
            await expect(icon).toBeDisplayed()
        }

        // 7) поля підсвічені червоним (через class атрибут)
        const usernameClass = await LoginPage.inputUsername.getAttribute('class')
        const passwordClass = await LoginPage.inputPassword.getAttribute('class')
        expect(usernameClass).toContain('error')
        expect(passwordClass).toContain('error')
    })
})
