/* Commonwealth Cards shop data and cart.
 * STOREFRONT_TOKEN is the public Headless Storefront token. It is safe in the browser.
 * This file never logs the token.
 */
(function (global) {
  const STORE_DOMAIN = "https://dqi02z-jz.myshopify.com";
  const API_VERSION = "2026-10";
  const STOREFRONT_TOKEN = "1cac57c4a88c918e6713abe8543fd38e";
  const CART_KEY = "cwc-shop-cart-id";

  const PRODUCTS_QUERY = `query ShopProducts($cursor: String) {
    products(first: 250, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        handle
        title
        productType
        availableForSale
        description
        featuredImage { url altText }
        variants(first: 1) {
          nodes {
            id
            availableForSale
            price { amount currencyCode }
          }
        }
      }
    }
  }`;

  const CART_FIELDS = `id checkoutUrl
    lines(first: 100) {
      nodes {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            price { amount currencyCode }
            product { title }
          }
        }
      }
    }`;

  const CART_QUERY = `query ShopCart($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`;
  const CART_CREATE = `mutation ShopCartCreate($input: CartInput!) {
    cartCreate(input: $input) { cart { ${CART_FIELDS} } userErrors { field message } warnings { code message } }
  }`;
  const CART_ADD = `mutation ShopCartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { field message } warnings { code message } }
  }`;
  const CART_UPDATE = `mutation ShopCartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { field message } warnings { code message } }
  }`;
  const CART_REMOVE = `mutation ShopCartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } userErrors { field message } warnings { code message } }
  }`;

  function buyerIdentity() {
    return {
      countryCode: "US",
      preferences: { delivery: { deliveryMethod: ["PICK_UP"] } },
    };
  }

  async function storefront(query, variables) {
    if (!STOREFRONT_TOKEN) {
      throw new Error("The shop token is not set yet.");
    }
    const response = await fetch(STORE_DOMAIN + "/api/" + API_VERSION + "/graphql.json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query: query, variables: variables || {} }),
    });
    if (!response.ok) {
      throw new Error("The shop could not be reached.");
    }
    const payload = await response.json();
    if (payload.errors && payload.errors.length) {
      throw new Error("The shop returned an error.");
    }
    return payload.data;
  }

  function normalizeProduct(node) {
    const variant = node.variants && node.variants.nodes && node.variants.nodes[0];
    const available = Boolean(node.availableForSale && variant && variant.availableForSale);
    return {
      handle: node.handle,
      title: node.title,
      productType: node.productType || "",
      description: node.description || "",
      price: variant && variant.price ? variant.price.amount : "0",
      available: available,
      image: node.featuredImage && node.featuredImage.url ? node.featuredImage.url : null,
      variantId: variant ? variant.id : null,
    };
  }

  function cartFromApi(cart) {
    if (!cart) return { id: null, checkoutUrl: null, lines: [] };
    return {
      id: cart.id,
      checkoutUrl: cart.checkoutUrl,
      lines: (cart.lines.nodes || []).map(function (line) {
        const merchandise = line.merchandise || {};
        return {
          id: line.id,
          quantity: line.quantity,
          variantId: merchandise.id,
          title: merchandise.product ? merchandise.product.title : "Item",
          price: merchandise.price ? merchandise.price.amount : "0",
        };
      }),
    };
  }

  function userError(payload) {
    const errors = payload && payload.userErrors;
    if (errors && errors.length) {
      throw new Error(errors[0].message || "The cart could not be updated.");
    }
  }

  function cartResult(payload) {
    userError(payload);
    const cart = cartFromApi(payload && payload.cart);
    const warnings = ((payload && payload.warnings) || []).filter(function (warning) {
      const code = warning && warning.code ? String(warning.code) : "";
      return warning && warning.message && code.indexOf("DISCOUNT_") !== 0;
    });
    if (warnings.length) cart.warning = warnings[0].message;
    return cart;
  }

  function checkoutUrl(cart) {
    if (!cart || !cart.checkoutUrl) throw new Error("Checkout is not ready.");
    let url;
    try {
      url = new URL(cart.checkoutUrl);
    } catch (err) {
      throw new Error("Checkout is not ready.");
    }
    if (url.protocol !== "https:") throw new Error("Checkout is not ready.");
    // The Online Store password stays on. This channel keeps checkout off the password page.
    if (!url.searchParams.has("channel")) url.searchParams.set("channel", "headless-storefronts");
    return url.href;
  }

  const CHECKOUT_EVENT_TIMEOUT_MS = 1000;

  function reportBeginCheckout(cart, onDone) {
    let finished = false;
    function done() {
      if (finished) return;
      finished = true;
      onDone();
    }

    try {
      if (typeof gtag !== "function") {
        done();
        return;
      }
      const lines = cart && cart.lines ? cart.lines : [];
      const items = [];
      let value = 0;
      lines.forEach(function (line) {
        const price = Number(line && line.price);
        const quantity = Number(line && line.quantity);
        if (!Number.isFinite(quantity) || quantity <= 0) return;
        const unitPrice = Number.isFinite(price) && price >= 0 ? price : 0;
        value += unitPrice * quantity;
        items.push({
          item_id: String((line && (line.variantId || line.id)) || ""),
          item_name: String((line && line.title) || "Item"),
          price: unitPrice,
          quantity: quantity,
        });
      });
      if (!items.length) {
        done();
        return;
      }
      const timer = window.setTimeout(done, CHECKOUT_EVENT_TIMEOUT_MS);
      gtag("event", "begin_checkout", {
        send_to: "G-N5RHCMXCWV",
        currency: "USD",
        value: Math.round(value * 100) / 100,
        items: items,
        event_callback: function () {
          window.clearTimeout(timer);
          done();
        },
        event_timeout: CHECKOUT_EVENT_TIMEOUT_MS,
      });
    } catch (err) {
      // Tracking must never block or break checkout.
      done();
    }
  }

  function createStorefrontAdapter() {
    let checkoutStarted = false;
    let checkoutResetTimer = null;

    function resetCheckout() {
      checkoutStarted = false;
      if (checkoutResetTimer) {
        window.clearTimeout(checkoutResetTimer);
        checkoutResetTimer = null;
      }
    }

    window.addEventListener("pageshow", resetCheckout);

    return {
      preview: false,
      async loadProducts() {
        const products = [];
        let cursor = null;
        let guard = 0;
        do {
          const data = await storefront(PRODUCTS_QUERY, { cursor: cursor });
          const connection = data.products;
          (connection.nodes || []).forEach(function (node) {
            products.push(normalizeProduct(node));
          });
          cursor = connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null;
          guard += 1;
        } while (cursor && guard < 20);
        return products;
      },
      async loadCart() {
        const id = localStorage.getItem(CART_KEY);
        if (!id) return { id: null, checkoutUrl: null, lines: [] };
        const data = await storefront(CART_QUERY, { id: id });
        if (!data.cart) {
          localStorage.removeItem(CART_KEY);
          return { id: null, checkoutUrl: null, lines: [] };
        }
        return cartFromApi(data.cart);
      },
      async addItem(product) {
        if (!product.variantId) throw new Error("This item cannot be added.");
        let cart = await this.loadCart();
        if (!cart.id) {
          const created = await storefront(CART_CREATE, {
            input: {
              lines: [{ quantity: 1, merchandiseId: product.variantId }],
              buyerIdentity: buyerIdentity(),
            },
          });
          cart = cartResult(created.cartCreate);
        } else {
          const added = await storefront(CART_ADD, {
            cartId: cart.id,
            lines: [{ quantity: 1, merchandiseId: product.variantId }],
          });
          cart = cartResult(added.cartLinesAdd);
        }
        localStorage.setItem(CART_KEY, cart.id);
        return cart;
      },
      async setQuantity(lineId, quantity) {
        const id = localStorage.getItem(CART_KEY);
        if (!id) return { id: null, checkoutUrl: null, lines: [] };
        if (quantity <= 0) return this.removeItem(lineId);
        const updated = await storefront(CART_UPDATE, {
          cartId: id,
          lines: [{ id: lineId, quantity: quantity }],
        });
        return cartResult(updated.cartLinesUpdate);
      },
      async removeItem(lineId) {
        const id = localStorage.getItem(CART_KEY);
        if (!id) return { id: null, checkoutUrl: null, lines: [] };
        const removed = await storefront(CART_REMOVE, { cartId: id, lineIds: [lineId] });
        return cartResult(removed.cartLinesRemove);
      },
      checkout(cart) {
        const href = checkoutUrl(cart);
        if (checkoutStarted) return;
        checkoutStarted = true;
        reportBeginCheckout(cart, function () {
          try {
            window.location.assign(href);
          } catch (err) {
            resetCheckout();
            throw err;
          }
          // If the shopper stays on this page, unlock Checkout again.
          checkoutResetTimer = window.setTimeout(resetCheckout, 2500);
        });
      },
    };
  }

  function createMockAdapter(catalog) {
    const lines = [];
    function snapshot() {
      return {
        id: "preview",
        checkoutUrl: null,
        lines: lines.map(function (line) { return Object.assign({}, line); }),
      };
    }
    return {
      preview: true,
      async loadProducts() {
        const products = [];
        (catalog.sections || []).forEach(function (section) {
          (section.products || []).forEach(function (product) {
            products.push({
              handle: product.handle,
              title: product.title,
              productType: product.productType || "",
              description: "",
              price: product.price,
              available: Boolean(product.available),
              image: product.image || null,
              variantId: product.handle,
            });
          });
        });
        return products;
      },
      async loadCart() { return snapshot(); },
      async addItem(product) {
        const existing = lines.find(function (line) { return line.variantId === product.variantId; });
        if (existing) existing.quantity += 1;
        else lines.push({
          id: product.variantId,
          variantId: product.variantId,
          title: product.title,
          price: product.price,
          quantity: 1,
        });
        return snapshot();
      },
      async setQuantity(lineId, quantity) {
        const line = lines.find(function (item) { return item.id === lineId; });
        if (!line) return snapshot();
        if (quantity <= 0) return this.removeItem(lineId);
        line.quantity = quantity;
        return snapshot();
      },
      async removeItem(lineId) {
        const index = lines.findIndex(function (line) { return line.id === lineId; });
        if (index >= 0) lines.splice(index, 1);
        return snapshot();
      },
      checkout() {
        throw new Error("Preview only. Orders are not placed from this page.");
      },
    };
  }

  global.CWCShopStore = {
    createStorefrontAdapter: createStorefrontAdapter,
    createMockAdapter: createMockAdapter,
  };
})(window);
