/**
 * Recently Viewed Products — storefront widget.
 *
 * - On product pages, records the viewed product handle in localStorage
 *   (key is scoped per shop; max 20 handles, newest first, no cookies,
 *   no personal data, no network call to the app server).
 * - Wherever the block is placed, renders the shopper's last viewed
 *   products (excluding the product currently being viewed) by fetching
 *   each product's public /products/<handle>.js feed.
 * - "Add to cart" posts the first available variant to /cart/add.js.
 * - Re-initialises on Shopify's shopify:section:load event (theme editor).
 */
(function () {
  "use strict";

  var MAX_STORED = 20;

  function storageKey(shop) {
    return "digitrix-rvp:" + (shop || "shop");
  }

  function readHistory(shop) {
    try {
      var raw = window.localStorage.getItem(storageKey(shop));
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (h) { return typeof h === "string" && h; });
    } catch (e) {
      return [];
    }
  }

  function writeHistory(shop, handles) {
    try {
      window.localStorage.setItem(storageKey(shop), JSON.stringify(handles.slice(0, MAX_STORED)));
    } catch (e) {
      /* storage unavailable (private mode) — fail silently */
    }
  }

  function recordView(shop, handle) {
    if (!handle) return;
    var history = readHistory(shop).filter(function (h) { return h !== handle; });
    history.unshift(handle);
    writeHistory(shop, history);
  }

  function money(cents, format) {
    if (typeof cents !== "number") return "";
    var amount = (cents / 100).toFixed(2);
    var fmt = format || "${{amount}}";
    return fmt
      .replace("{{amount}}", amount)
      .replace("{{amount_no_decimals}}", String(Math.round(cents / 100)))
      .replace("{{amount_with_comma_separator}}", amount.replace(".", ","));
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function firstAvailableVariant(product) {
    if (!product.variants || !product.variants.length) return null;
    for (var i = 0; i < product.variants.length; i++) {
      if (product.variants[i].available) return product.variants[i];
    }
    return product.variants[0];
  }

  function renderCard(root, product, opts) {
    var card = el("article", "rvp__card");
    var link = el("a", "rvp__link");
    link.href = product.url || ("/products/" + product.handle);

    var imgSrc = product.featured_image || (product.images && product.images[0]) || "";
    if (imgSrc) {
      var img = el("img", "rvp__img");
      img.src = imgSrc;
      img.alt = product.title || "";
      img.loading = "lazy";
      link.appendChild(img);
    }

    var body = el("div", "rvp__body");
    if (opts.showVendor && product.vendor) {
      body.appendChild(el("p", "rvp__vendor", product.vendor));
    }
    body.appendChild(el("p", "rvp__name", product.title || ""));
    if (opts.showPrice && typeof product.price === "number") {
      var priceRow = el("p", "rvp__price");
      priceRow.appendChild(el("span", "rvp__price-now", money(product.price, opts.moneyFormat)));
      var compareAt = product.compare_at_price;
      if (opts.showSale && typeof compareAt === "number" && compareAt > product.price) {
        priceRow.appendChild(el("s", "rvp__price-was", money(compareAt, opts.moneyFormat)));
        var pct = Math.round((1 - product.price / compareAt) * 100);
        if (pct > 0) priceRow.appendChild(el("span", "rvp__save", "Save " + pct + "%"));
      }
      body.appendChild(priceRow);
    }
    link.appendChild(body);
    card.appendChild(link);

    if (opts.showAddToCart) {
      var variant = firstAvailableVariant(product);
      if (variant) {
        var btn = el("button", "rvp__add", variant.available ? "Add to cart" : "Sold out");
        btn.type = "button";
        btn.disabled = !variant.available;
        btn.addEventListener("click", function () {
          btn.disabled = true;
          btn.textContent = "Adding…";
          fetch("/cart/add.js", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: variant.id, quantity: 1 }),
          })
            .then(function (res) {
              if (!res.ok) throw new Error("add failed");
              btn.textContent = "Added ✓";
              document.dispatchEvent(new CustomEvent("digitrix-rvp:added", { detail: { handle: product.handle } }));
              setTimeout(function () { btn.textContent = "Add to cart"; btn.disabled = false; }, 1800);
            })
            .catch(function () {
              btn.textContent = "Add to cart";
              btn.disabled = false;
            });
        });
        card.appendChild(btn);
      }
    }
    return card;
  }

  function initBlock(root) {
    if (root.dataset.rvpInit) return;
    root.dataset.rvpInit = "1";

    var shop = root.dataset.shop || "";
    var current = root.dataset.currentHandle || "";
    var maxItems = parseInt(root.dataset.maxItems || "6", 10) || 6;
    var opts = {
      showPrice: root.dataset.showPrice !== "false",
      showVendor: root.dataset.showVendor === "true",
      showAddToCart: root.dataset.showAddToCart !== "false",
      showClear: root.dataset.showClear !== "false",
      showSale: root.dataset.showSale !== "false",
      moneyFormat: root.dataset.moneyFormat || "${{amount}}",
    };

    // Record this product view first, so the current product is excluded
    // from the list below but counted for the next page.
    recordView(shop, current);

    var head = root.querySelector("[data-rvp-head]");
    var list = root.querySelector("[data-rvp-list]");
    var status = root.querySelector("[data-rvp-status]");
    var empty = root.querySelector("[data-rvp-empty]");
    var clearBtn = root.querySelector("[data-rvp-clear]");

    var history = readHistory(shop).filter(function (h) { return h !== current; }).slice(0, maxItems);
    if (!history.length) {
      // Nothing to show yet — keep the block invisible on the live store.
      return;
    }

    if (head) head.hidden = false;
    if (status) status.hidden = false;

    var fetches = history.map(function (handle) {
      return fetch("/products/" + encodeURIComponent(handle) + ".js")
        .then(function (res) { return res.ok ? res.json() : null; })
        .catch(function () { return null; });
    });

    Promise.all(fetches).then(function (products) {
      if (status) status.hidden = true;
      var shown = 0;
      products.forEach(function (product) {
        if (!product) return;
        list.appendChild(renderCard(root, product, opts));
        shown += 1;
      });
      if (!shown) {
        if (empty) empty.hidden = false;
        return;
      }
      if (clearBtn && opts.showClear) {
        clearBtn.hidden = false;
        clearBtn.addEventListener("click", function () {
          writeHistory(shop, []);
          list.innerHTML = "";
          if (head) head.hidden = true;
          if (empty) empty.hidden = false;
        });
      }
    });
  }

  function initAll() {
    document.querySelectorAll("[data-recently-viewed]").forEach(initBlock);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
  document.addEventListener("shopify:section:load", initAll);
})();
