# commonwealth-cards

Static site for [commonwealthcards.com](https://commonwealthcards.com), published from `main` with GitHub Pages.

## Online shop (`shop.html`)

The shop page is built and not for sale yet. It is unlisted: it is not in the header, footer, or `sitemap.xml`, and it sends `noindex`.

While `SHOP_ENABLED` is `false`, the page shows an "Online shop coming soon" state only. It does not load the Shopify script, and it does not show products, prices, add to cart, or checkout.

### Turn products on

Do these steps in order. The same notes are in the comment at the top of `shop.html`.

1. **Collection handles.** In `<template id="shopify-catalog">`, replace each placeholder `handle` with the real collection handle from Shopify Admin → Products → Collections. The handle is the slug in the collection URL.
   - `placeholder-sealed-wax-pokemon-tcg` — Sealed Wax: Pokémon & TCG
   - `placeholder-sealed-wax-sports` — Sealed Wax: Sports
   - `placeholder-graded-cards` — Graded Cards
   - `placeholder-singles` — Singles
   - `placeholder-misc` — Misc

   The store domain is already set on `<shopify-store store-domain="https://dqi02z-jz.myshopify.com">`. No public access token is set. Add `public-access-token` on `<shopify-store>` only if you later need inventory counts, metafields, or customer accounts.

2. **The switch.** In the script near the bottom of `shop.html`, set `SHOP_ENABLED` to `true`. That is the only switch. It mounts the template and inserts `https://cdn.shopify.com/storefront/web-components.js`. Until the flag is `true`, the browser does not request Shopify. Leave that script URL inside the `SHOP_ENABLED` check.

   The mounted components are `shopify-store`, `shopify-context` (one per collection handle), `shopify-list-context`, `shopify-data`, `shopify-money`, `shopify-media`, `shopify-variant-selector`, and `shopify-cart`. Each collection lists up to 12 products. Change `first="12"` on `shopify-list-context` to show a different number.

3. **Checkout domain.** Checkout is hosted by Shopify, not by this site. Connect `shop.commonwealthcards.com` in the Shopify admin and make it the store's primary domain before launch. The checkout link inside `<shopify-cart>`, and `shopify-store` `buyNow()`, then open on that subdomain. This page does not hardcode a checkout URL.

4. **List the page.** Remove `<meta name="robots" content="noindex, follow" />` from `shop.html`, add the page to the header and footer navigation, and add `https://commonwealthcards.com/shop.html` to `sitemap.xml`.

Trade Night copy on the shop page says Friday, December 18, 2026, 6 to 10 PM. When that date changes, update it on `shop.html` too.
