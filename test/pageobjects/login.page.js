import { $ , $$ } from '@wdio/globals'
import Page from './page.js'

class LoginPage extends Page {
    // поля
    get inputUsername () { return $('#user-name') }
    get inputPassword () { return $('#password') }
    get btnLogin () { return $('#login-button') }

    // контейнер логіну (щоб впевнитися, що лишилися на цій сторінці)
    get container () { return $('[data-test="login-container"]') }

    // елементи помилки
    get errorMessage () { return $('[data-test="error"]') }
    get errorButton () { return $('[data-test="error-button"]') }
    get errorIcons () { return $$('svg.error_icon') }

    async login (username, password) {
        await this.inputUsername.setValue(username)
        await this.inputPassword.setValue(password)
        await this.btnLogin.click()
    }

    open () {
        return super.open('')
    }
}

export default new LoginPage()
