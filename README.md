# commonwealth-cards

Static site for [commonwealthcards.com](https://commonwealthcards.com), published from `main` with GitHub Pages.

## Online shop (`shop.html`)

The shop page is built and not for sale yet. The online shop will carry sealed wax only. It is unlisted: it is not in the header, footer, or `sitemap.xml`, and it sends `noindex`.

While `SHOP_ENABLED` is `false`, the page shows an "Online shop coming soon" state only. It does not load the Shopify script, and it does not show products, prices, add to cart, or checkout.

`shop-preview.html` is a private catalog preview for review. It is not linked from the navigation, it sends `noindex`, and it does not call Shopify. It renders the saved product list in `shop-preview-catalog.json` with the same card layout the live shop will use. Customers see the price and either In stock or Sold out. Quantity numbers are not shown. Products without a photo use a branded placeholder. A real photo replaces that placeholder once one is added.

Online orders are for in-store pickup only at Commonwealth Cards. Checkout goes to Shopify's secure checkout.

### Turn products on

Collection handles are already set in `<template id="shopify-catalog">`:

- `sealed-wax-pokemon-tcg` — Sealed Wax: Pokémon & TCG
- `sealed-wax-sports` — Sealed Wax: Sports

The store domain is already set on `<shopify-store store-domain="https://dqi02z-jz.myshopify.com">`. Each section requests up to 60 products, sorted by title, which covers the current catalog.

These steps are still open, in this order:

1. **Storefront access.** The Storefront API is blocked while the Shopify Online Store is password-locked. Bradley is deciding between removing the Online Store password and adding a Headless public access token on `<shopify-store>`.
2. **Local pickup.** Enable local pickup in Shopify. Online orders are pickup only. There is no shipping for now.
3. **Checkout domain.** Connect `shop.commonwealthcards.com` in the Shopify admin and make it the store's primary domain. The checkout link inside `<shopify-cart>`, and `shopify-store` `buyNow()`, then open on that subdomain. Checkout is Shopify's secure checkout. This page does not hardcode a checkout URL.
4. **The switch.** In the script near the bottom of `shop.html`, set `SHOP_ENABLED` to `true`. That is the only switch. It mounts the template and inserts `https://cdn.shopify.com/storefront/web-components.js`. Until the flag is `true`, the browser does not request Shopify. Leave that script URL inside the `SHOP_ENABLED` check.
5. **List the page.** Remove `<meta name="robots" content="noindex, follow" />` from `shop.html`, add the page to the header and footer navigation, and add `https://commonwealthcards.com/shop.html` to `sitemap.xml`. Leave `shop-preview.html` unlisted.

No public access token is set. Add `public-access-token` on `<shopify-store>` only if the Headless token is the access path Bradley chooses, or later if inventory counts, metafields, or customer accounts are needed. Sold-out cards use `availableForSale` and do not show a quantity.

Trade Night copy on the shop page says Friday, January 29, 2027, 6 to 10 PM. When that date changes, update it on `shop.html` and `shop-preview.html` too.
