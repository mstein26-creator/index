/* Shop renderer for shop.html. */
(function (global) {
  const SECTIONS = [
    { id: "poke-wax", label: "Poke Wax", types: ["Pokémon Sealed"] },
    { id: "sports-wax", label: "Sports Wax", types: ["Sports Sealed Wax"] },
    { id: "mtg-wax", label: "Magic The Gathering Wax", types: ["Magic: The Gathering Sealed"] },
    { id: "one-piece-wax", label: "One Piece Wax", types: ["One Piece Sealed"] },
    { id: "poke-raw", label: "Poke Raw", types: ["Pokémon Single"] },
    { id: "poke-graded", label: "Poke Graded", types: ["Pokémon Graded Card"] },
    { id: "sports-raw", label: "Sports Raw", types: ["Sports Single"] },
    { id: "sports-graded", label: "Sports Graded", types: ["Sports Graded Card"] },
    { id: "everything-else", label: "Everything Else", types: null },
  ];
  const KNOWN_TYPES = SECTIONS.reduce(function (all, section) {
    return section.types ? all.concat(section.types) : all;
  }, []);
  const PAGE_SIZE = 36;

  function money(amount) {
    const value = Number(amount);
    if (!Number.isFinite(value)) return "";
    return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
  }

  function sectionFor(product) {
    const match = SECTIONS.find(function (section) {
      return section.types && section.types.indexOf(product.productType) !== -1;
    });
    return match ? match.id : "everything-else";
  }

  function franchiseOf(product) {
    return String(product.productType || "Other").replace(/ Card$/, "");
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function start(options) {
    const root = document.getElementById(options.rootId);
    const adapter = options.adapter;
    const state = {
      products: [],
      section: "poke-wax",
      franchise: "all",
      query: "",
      sort: "name",
      shown: PAGE_SIZE,
      cart: { lines: [] },
    };

    root.replaceChildren();
    const hero = el("section", "shop-hero");
    const heroInner = el("div", "container");
    const eyebrow = el("p", "eyebrow", "Stafford shop");
    const title = el("h1", null, "Shop Commonwealth Cards");
    const intro = el("p", null, "Sealed wax and singles from the Stafford shop.");
    heroInner.append(eyebrow, title, intro);
    hero.append(heroInner);

    const wrap = el("div", "container");
    const pickup = el("p", "pickup-note", "Online orders are for in-store pickup only at Commonwealth Cards. We'll email you when your order is ready. Checkout goes to Shopify's secure checkout.");
    const toolbar = el("div", "shop-toolbar");
    const cats = el("div", "shop-cats");
    cats.setAttribute("role", "tablist");
    cats.setAttribute("aria-label", "Shop sections");
    const controls = el("div", "shop-controls");
    const search = el("input");
    search.type = "search";
    search.placeholder = "Search all sections";
    search.setAttribute("aria-label", "Search all sections");
    const sort = el("select");
    sort.setAttribute("aria-label", "Sort products");
    [["name", "Name"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"]].forEach(function (pair) {
      const option = el("option", null, pair[1]);
      option.value = pair[0];
      sort.append(option);
    });
    const cartButton = el("button", "shop-cart-button", "Cart");
    cartButton.type = "button";
    controls.append(search, sort, cartButton);
    const chips = el("div", "shop-cats");
    chips.hidden = true;
    const status = el("p", "shop-status");
    const error = el("p", "shop-error");
    error.hidden = true;
    const results = el("div", "shop-results");
    const moreWrap = el("div", "shop-more");
    const more = el("button", "shop-load", "Load more");
    more.type = "button";
    moreWrap.append(more);
    toolbar.append(cats, controls, chips);
    wrap.append(pickup, toolbar, status, error, results, moreWrap);

    const cart = el("div", "shop-cart");
    cart.setAttribute("role", "dialog");
    cart.setAttribute("aria-modal", "true");
    cart.setAttribute("aria-label", "Cart");
    const panel = el("div", "shop-cart-panel");
    const cartHead = el("div", "shop-cart-head");
    const cartTitle = el("h2", null, "Cart");
    const cartPickup = el("p", "pickup-note", "Pickup only at Commonwealth Cards. We'll email you when your order is ready.");
    cartHead.append(cartTitle, cartPickup);
    const cartLines = el("div", "shop-cart-lines");
    const cartFoot = el("div", "shop-cart-foot");
    const cartTotal = el("p", "shop-price");
    const cartTax = el("p", "shop-tax", "Tax calculated at checkout");
    cartTax.hidden = true;
    const cartError = el("p", "shop-error");
    cartError.hidden = true;
    const checkout = el("button", "primary-button", adapter.preview ? "Preview only" : "Checkout");
    checkout.type = "button";
    checkout.hidden = true;
    const close = el("button", "secondary-button", "Close cart");
    close.type = "button";
    cartFoot.append(cartTotal, cartTax, cartError, checkout, close);
    panel.append(cartHead, cartLines, cartFoot);
    cart.append(panel);

    root.append(hero, wrap, cart);

    function availableProducts() {
      return state.products.filter(function (product) { return product.available; });
    }

    function sectionProducts(sectionId) {
      return availableProducts().filter(function (product) { return sectionFor(product) === sectionId; });
    }

    function visibleProducts() {
      const query = state.query.trim().toLowerCase();
      let list = query
        ? availableProducts().filter(function (product) {
            return product.title.toLowerCase().indexOf(query) !== -1;
          })
        : sectionProducts(state.section);
      if (!query && state.section === "everything-else" && state.franchise !== "all") {
        list = list.filter(function (product) { return franchiseOf(product) === state.franchise; });
      }
      list = list.slice().sort(function (a, b) {
        if (state.sort === "price-asc") return Number(a.price) - Number(b.price) || a.title.localeCompare(b.title);
        if (state.sort === "price-desc") return Number(b.price) - Number(a.price) || a.title.localeCompare(b.title);
        return a.title.localeCompare(b.title);
      });
      return list;
    }

    function renderCats() {
      cats.replaceChildren();
      SECTIONS.forEach(function (section) {
        const count = sectionProducts(section.id).length;
        const button = el("button", null, section.label + " (" + count + ")");
        button.type = "button";
        button.setAttribute("aria-pressed", String(!state.query && state.section === section.id));
        button.addEventListener("click", function () {
          state.section = section.id;
          state.franchise = "all";
          state.query = "";
          search.value = "";
          state.shown = PAGE_SIZE;
          render();
        });
        cats.append(button);
      });
      const active = cats.querySelector('[aria-pressed="true"]');
      if (active) active.scrollIntoView({ inline: "nearest", block: "nearest" });
    }

    function renderChips() {
      const show = !state.query && state.section === "everything-else";
      chips.hidden = !show;
      chips.replaceChildren();
      if (!show) return;
      const names = [];
      sectionProducts("everything-else").forEach(function (product) {
        const name = franchiseOf(product);
        if (names.indexOf(name) === -1) names.push(name);
      });
      names.sort();
      ["all"].concat(names).forEach(function (name) {
        const button = el("button", "shop-chip", name === "all" ? "All" : name);
        button.type = "button";
        button.setAttribute("aria-pressed", String(state.franchise === name));
        button.addEventListener("click", function () {
          state.franchise = name;
          state.shown = PAGE_SIZE;
          render();
        });
        chips.append(button);
      });
    }

    function addButton(product) {
      const button = el("button", "primary-button", "Add to cart");
      button.type = "button";
      button.addEventListener("click", function () {
        button.disabled = true;
        adapter.addItem(product).then(function (cartState) {
          applyCart(cartState);
          button.textContent = "Added";
          cart.classList.add("open");
          window.setTimeout(function () {
            button.textContent = "Add to cart";
            button.disabled = false;
          }, 1200);
        }).catch(function (err) {
          button.disabled = false;
          showError(err);
        });
      });
      return button;
    }

    function renderResults() {
      const list = visibleProducts();
      const page = list.slice(0, state.shown);
      results.replaceChildren();
      status.textContent = list.length + (list.length === 1 ? " item" : " items");
      if (!list.length) {
        results.append(el("p", "shop-empty", "No available items match."));
        moreWrap.hidden = true;
        return;
      }
      const photoItems = page.filter(function (product) { return Boolean(product.image); });
      const plainItems = page.filter(function (product) { return !product.image; });
      if (photoItems.length) {
        const grid = el("div", "shop-grid");
        photoItems.forEach(function (product) {
          const card = el("article", "shop-card");
          const photo = el("div", "shop-photo");
          const img = document.createElement("img");
          img.src = product.image;
          img.alt = product.title;
          img.loading = "lazy";
          img.decoding = "async";
          photo.append(img);
          card.append(photo, el("h3", null, product.title), el("p", "shop-price", money(product.price)), addButton(product));
          grid.append(card);
        });
        results.append(grid);
      }
      if (plainItems.length) {
        const listNode = el("div", "shop-list");
        plainItems.forEach(function (product) {
          const row = el("article", "shop-row");
          row.append(el("h3", null, product.title), el("p", "shop-price", money(product.price)), addButton(product));
          listNode.append(row);
        });
        results.append(listNode);
      }
      moreWrap.hidden = state.shown >= list.length;
    }

    function renderCart() {
      const lines = state.cart.lines || [];
      const count = lines.reduce(function (sum, line) { return sum + line.quantity; }, 0);
      cartButton.textContent = count ? "Cart (" + count + ")" : "Cart";
      cartButton.setAttribute("aria-label", count ? "Cart, " + count + " items" : "Cart");
      cartLines.replaceChildren();
      let total = 0;
      lines.forEach(function (line) {
        total += Number(line.price) * line.quantity;
        const row = el("div", "shop-line");
        const info = el("div");
        info.append(el("strong", null, line.title), el("p", "shop-price", money(line.price)));
        const actions = el("div", "shop-line-actions");
        const minus = el("button", null, "−");
        const qty = el("span", null, String(line.quantity));
        const plus = el("button", null, "+");
        const remove = el("button", null, "Remove");
        minus.type = plus.type = remove.type = "button";
        minus.setAttribute("aria-label", "Decrease quantity");
        plus.setAttribute("aria-label", "Increase quantity");
        minus.addEventListener("click", function () {
          adapter.setQuantity(line.id, line.quantity - 1).then(applyCart).catch(showError);
        });
        plus.addEventListener("click", function () {
          adapter.setQuantity(line.id, line.quantity + 1).then(applyCart).catch(showError);
        });
        remove.addEventListener("click", function () {
          adapter.removeItem(line.id).then(applyCart).catch(showError);
        });
        actions.append(minus, qty, plus, remove);
        row.append(info, actions);
        cartLines.append(row);
      });
      if (!lines.length) cartLines.append(el("p", "shop-empty", "Your cart is empty."));
      cartTotal.textContent = lines.length ? "Subtotal " + money(total) : "";
      cartTax.hidden = !lines.length;
      checkout.hidden = !lines.length;
    }

    function applyCart(cartState) {
      state.cart = cartState || { lines: [] };
      renderCart();
      if (state.cart.warning) showError({ message: state.cart.warning });
      else {
        cartError.hidden = true;
        error.hidden = true;
      }
    }

    function showError(err) {
      const message = err && err.message ? err.message : "Something went wrong.";
      error.hidden = false;
      error.textContent = message;
      cartError.hidden = false;
      cartError.textContent = message;
    }

    function render() {
      renderCats();
      renderChips();
      renderResults();
      renderCart();
    }

    search.addEventListener("input", function () {
      state.query = search.value;
      state.shown = PAGE_SIZE;
      render();
    });
    sort.addEventListener("change", function () {
      state.sort = sort.value;
      state.shown = PAGE_SIZE;
      render();
    });
    more.addEventListener("click", function () {
      state.shown += PAGE_SIZE;
      renderResults();
    });
    function closeCart() {
      cart.classList.remove("open");
    }
    cartButton.addEventListener("click", function () { cart.classList.add("open"); });
    close.addEventListener("click", closeCart);
    cart.addEventListener("click", function (event) {
      if (event.target === cart) closeCart();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && cart.classList.contains("open")) closeCart();
    });
    checkout.addEventListener("click", function () {
      try {
        adapter.checkout(state.cart);
      } catch (err) {
        showError(err);
      }
    });

    status.textContent = "Loading the shop…";
    Promise.all([adapter.loadProducts(), adapter.loadCart()]).then(function (pair) {
      state.products = pair[0] || [];
      state.cart = pair[1] || { lines: [] };
      error.hidden = true;
      render();
    }).catch(function (err) {
      status.textContent = "";
      showError(err);
    });
  }

  global.CWCShopApp = { start: start, sections: SECTIONS };
})(window);
