import { $ , $$ } from '@wdio/globals'
import Page from './page.js'

class InventoryPage extends Page {
    // базові елементи сторінки
    get inventoryContainer () { return $('#inventory_container') }
    get cartContainer () { return $('#shopping_cart_container') }
    get titleProducts () { return $('[data-test="title"]') }

    // бургер-меню
    get burgerBtn () { return $('#react-burger-menu-btn') }
    get menuWrap () { return $('.bm-menu-wrap') }
    get menuItems () { return $$('.bm-item-list a.bm-item') }

    // пункти меню
    get menuAllItems () { return $('#inventory_sidebar_link') }
    get menuAbout () { return $('#about_sidebar_link') }
    get menuLogout () { return $('#logout_sidebar_link') }
    get menuReset () { return $('#reset_sidebar_link') }

    // кошик
    get cartLink () { return $('.shopping_cart_link') }
    get cartBadge () { return $('[data-test="shopping-cart-badge"]') }

    // будь-який продукт (для інших кейсів)
    get addBackpackBtn () { return $('[data-test="add-to-cart-sauce-labs-backpack"]') }

    // сортування
    get sortSelect () { return $('[data-test="product-sort-container"]') }
    get activeSortOption () { return $('[data-test="active-option"]') }
    get itemNameEls () { return $$('[data-test="inventory-item-name"]') }
    get itemPriceEls () { return $$('[data-test="inventory-item-price"]') }

    // футер + соцмережі
    get footer () { return $('[data-test="footer"]') }
    get linkTwitter () { return $('[data-test="social-twitter"]') }
    get linkFacebook () { return $('[data-test="social-facebook"]') }
    get linkLinkedIn () { return $('[data-test="social-linkedin"]') }

    async openMenu () {
        await this.burgerBtn.click()
        await expect(this.menuWrap).toHaveAttribute('aria-hidden', 'false')
    }

    async sortBy (value /* 'az' | 'za' | 'lohi' | 'hilo' */) {
        await this.sortSelect.selectByAttribute('value', value)
    }

    async getItemNames () {
        const els = await this.itemNameEls
        const out = []
        for (const el of els) out.push(await el.getText())
        return out
    }

    async getItemPrices () {
        const els = await this.itemPriceEls
        const out = []
        for (const el of els) {
            const txt = await el.getText() // "$29.99"
            out.push(parseFloat(txt.replace('$', '')))
        }
        return out
    }
}

export default new InventoryPage()
