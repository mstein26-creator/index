# commonwealth-cards

Static site for [commonwealthcards.com](https://commonwealthcards.com), published from `main` with GitHub Pages.

## Online shop (`shop.html`)

The shop page is built and not for sale yet. The online shop will carry sealed wax only. It is unlisted: it is not in the header, footer, or `sitemap.xml`, and it sends `noindex`.

While `SHOP_ENABLED` is `false`, the page shows an "Online shop coming soon" state only. It does not load the Shopify script, and it does not show products, prices, add to cart, or checkout.

When the shop is on, each collection requests up to 250 products and loads the next page while Shopify reports another page. Products that are not available for sale are hidden. They show again automatically after a restock. Quantity numbers are not shown.

`shop-preview.html` is a private catalog preview for review. It is not linked from the navigation and it sends `noindex`. It uses the same heading, pickup note, and card layout the live shop will use. A thin banner marks it as a preview. It shows only products with quantity above zero. Product photos load from the Shopify CDN. Products without a photo use a branded placeholder on a white tile. The preview does not call the Storefront API and does not place orders.

Online orders are for in-store pickup only at Commonwealth Cards. Checkout goes to Shopify's secure checkout.

### Turn products on

Collection handles are already set in `<template id="shopify-catalog">`:

- `sealed-wax-pokemon-tcg` — Sealed Wax: Pokémon & TCG
- `sealed-wax-sports` — Sealed Wax: Sports

The store domain is already set on `<shopify-store store-domain="https://dqi02z-jz.myshopify.com">`.

These steps are still open, in this order:

1. **Storefront access.** Use the Shopify Headless channel. The Online Store password stays on. At go-live, add the Headless public access token as `public-access-token` on `<shopify-store>`. Do not put that token in the file before go-live.
2. **Local pickup.** Enable local pickup in Shopify. Online orders are pickup only. There is no shipping for now.
3. **Checkout domain.** Connect `shop.commonwealthcards.com` in the Shopify admin and make it the store's primary domain. The checkout link inside `<shopify-cart>`, and `shopify-store` `buyNow()`, then open on that subdomain. Checkout is Shopify's secure checkout. This page does not hardcode a checkout URL.
4. **The switch.** In the script near the bottom of `shop.html`, set `SHOP_ENABLED` to `true`. That is the only switch. It mounts the template and inserts `https://cdn.shopify.com/storefront/web-components.js`. Until the flag is `true`, the browser does not request Shopify. Leave that script URL inside the `SHOP_ENABLED` check.
5. **List the page.** Remove `<meta name="robots" content="noindex, follow" />` from `shop.html`, add the page to the header and footer navigation, and add `https://commonwealthcards.com/shop.html` to `sitemap.xml`. Leave `shop-preview.html` unlisted.

Trade Night copy on the shop page says Friday, January 29, 2027, 6 to 10 PM. When that date changes, update it on `shop.html` and `shop-preview.html` too.
