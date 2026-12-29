# commonwealth-cards

Static site for [commonwealthcards.com](https://commonwealthcards.com), published from `main` with GitHub Pages.

## Online shop (`shop.html`)

The shop page sells in-stock inventory from the Stafford shop. `SHOP_ENABLED` is `true` on this branch. Do not merge until the owner says to publish it.

`shop-app.js` loads every product from `https://dqi02z-jz.myshopify.com`, 250 at a time, and groups in-stock items into these sections:

1. Poke Wax
2. Sports Wax
3. Magic The Gathering Wax
4. One Piece Wax
5. Poke Raw
6. Poke Graded
7. Sports Raw
8. Sports Graded
9. Everything Else

Unavailable products are hidden. The request asks only for id, handle, title, product type, availability, image, description, and the first variant id, price, and availability. It does not request metafields, tags, cost, or quantities. The public Headless token is in `shop-store.js`. The Online Store password stays on.

The cart is stored in `localStorage`. Pickup is preferred. Checkout follows Shopify's `checkoutUrl`, which opens on `https://shop.commonwealthcards.com`. The checkout link includes `channel=headless-storefronts` so the Online Store password does not block checkout. The cart shows a subtotal, and tax is calculated at checkout. If Shopify cannot add the requested quantity, the page shows that warning.

Online orders are for in-store pickup only at Commonwealth Cards.

Trade Night copy on the shop page says Friday, January 29, 2027, 6 to 10 PM. When that date changes, update it on `shop.html` too.
