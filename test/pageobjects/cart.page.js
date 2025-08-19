import { $ , $$ } from '@wdio/globals'
import Page from './page.js'

class CartPage extends Page {
    get title () { return $('[data-test="title"]') } // "Your Cart"
    get container () { return $('[data-test="cart-contents-container"]') }
    get items () { return $$('.cart_item') }
    get itemNames () { return $$('[data-test="inventory-item-name"]') }
    get itemQuantities () { return $$('[data-test="item-quantity"]') }

    // зручні посилання на перший елемент (достатньо для перевірки кейсу)
    get firstItemName () { return $('[data-test="inventory-item-name"]') }
    get firstItemQty () { return $('[data-test="item-quantity"]') }
}

export default new CartPage()
