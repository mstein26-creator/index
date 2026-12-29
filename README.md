# commonwealth-cards

Static site for [commonwealthcards.com](https://commonwealthcards.com), published from `main` with GitHub Pages.

## Online shop (`shop.html`)

The shop page is built and not for sale yet. It is unlisted: it is not in the header, footer, or `sitemap.xml`, and it sends `noindex`.

While `SHOP_ENABLED` is `false`, the page shows an "Online shop coming soon" state only. It does not call the Storefront API, and it does not show products, prices, add to cart, or checkout.

When the shop is on, `shop-app.js` loads every product from `https://dqi02z-jz.myshopify.com`, 250 at a time, and groups in-stock items into these sections:

1. Poke Wax
2. Sports Wax
3. Magic The Gathering Wax
4. One Piece Wax
5. Poke Raw
6. Poke Graded
7. Sports Raw
8. Sports Graded
9. Everything Else

Unavailable products are hidden. The request asks only for id, handle, title, product type, availability, image, description, and the first variant id, price, and availability. It does not request metafields, tags, cost, or quantities. The cart is stored in `localStorage`, pickup is preferred, and checkout uses Shopify's `checkoutUrl`.

`shop-preview.html` uses the same renderer with `shop-preview-data.json`. It is not linked from the navigation, it sends `noindex`, and it never places an order. SKUs are not shown.

Online orders are for in-store pickup only at Commonwealth Cards.

### Turn products on

These steps are still open, in this order:

1. **Storefront access.** Use the Shopify Headless channel. The Online Store password stays on. At go-live, set the Headless public token in `shop-store.js` as `STOREFRONT_TOKEN`. Leave it empty until then. The token is public, but do not add it before go-live.
2. **Local pickup.** Enable local pickup in Shopify. Online orders are pickup only.
3. **Checkout domain.** Connect `shop.commonwealthcards.com` in the Shopify admin and make it the store's primary domain so `checkoutUrl` opens on that subdomain.
4. **The switch.** In the script near the bottom of `shop.html`, set `SHOP_ENABLED` to `true`. Until then the browser does not call the Storefront API.
5. **List the page.** Remove `<meta name="robots" content="noindex, follow" />` from `shop.html`, add the page to the header and footer navigation, and add `https://commonwealthcards.com/shop.html` to `sitemap.xml`. Leave `shop-preview.html` unlisted.

Trade Night copy on the shop page says Friday, January 29, 2027, 6 to 10 PM. When that date changes, update it on `shop.html` too.
