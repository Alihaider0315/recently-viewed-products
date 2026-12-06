# Build Report — Recently Viewed Products (Shopify App #6)

Built 2026-11-30 as an MVP, following the exact structure of the sibling app
dynamic-collection-filter (App #5): Shopify Remix template, Prisma session
storage, theme app extension, Polaris admin.

Main commit: `0fe6482` — "feat: Recently Viewed Products MVP (App #6)".

## What was built

- **Theme app extension** `extensions/recently-viewed/`
  - `blocks/recently-viewed.liquid` — "Recently Viewed Products" app block
    for product / home / cart templates. Schema settings: heading, max
    products 1–12, show price, show vendor, quick Add to cart toggle, Clear
    button toggle, accent color. Design-mode hint; block hides itself on the
    live store until the shopper has viewed a product.
  - `assets/recently-viewed.js` — records product-page views in localStorage
    (`digitrix-rvp:<shop-domain>`, deduped, capped at 20, newest first, no
    cookies, no personal data); renders the last viewed products (excluding
    the current product) by fetching each `/products/<handle>.js` feed in
    parallel; cards show image, vendor (optional), title, price (shop money
    format) and a quick Add to cart button (first available variant via
    `/cart/add.js`); Clear button wipes history. Handles
    `shopify:section:load` re-render.
  - `assets/recently-viewed.css` — horizontal scroll-snap card row using the
    `--rvp-accent` CSS variable.
  - `locales/en.default.json`, `shopify.extension.toml`
    (block_templates = ["product", "index", "cart"]).
- **Admin** `app/routes/app.recently-viewed.tsx` — Polaris page: per-shop
  display defaults (heading 1–80 chars, max items 1–12, toggles, hex
  accent color validated) upserted into Prisma `RecentlyViewedSettings`,
  plus numbered usage instructions. Linked in the app NavMenu
  (`app/routes/app.tsx`).
- **Admin home** `app/routes/app._index.tsx` — replaced the template demo
  with a Recently Viewed Products quick-start page (shows whether settings
  have been saved).
- **Prisma** — `RecentlyViewedSettings` model (one row per shop, `@unique`
  shop) + migration `20251130000001_add_recently_viewed_settings`.
  Template `Session` model unchanged.
- **Config** — `shopify.app.toml`: name "Recently Viewed Products",
  scopes = `read_products`, **client_id intentionally EMPTY** (Partner app
  not created yet — do not invent one), no app_proxy. Webhooks
  `app/uninstalled` + `app/scopes_update` active; the three GDPR compliance
  subscriptions are present WITH handlers (`customers/data_request`,
  `customers/redact`, `shop/redact` — shop/redact deletes the shop's
  sessions + settings; the other two document that no customer personal
  data is stored, since history lives only in the shopper's browser).
- **Docs** — new `README.md` (features, how the widget works, setup,
  pre-submission checklist), `CHANGELOG.md` entry, `.env.example`.
- Verified zero leftover references to the sibling app in the tree
  (grep for dynamic/filterSettings/app.filters: no matches).

## Checks run

| Check | Result |
|---|---|
| `npm install --ignore-scripts` (Prisma postinstall ECONNRESET workaround) | ✅ PASS — 1138 packages |
| Prisma engines: copied `libquery_engine-debian-openssl-3.0.x.so.node` + `schema-engine-debian-openssl-3.0.x` from the sibling's node_modules (same @prisma/engines 6.19.3, hash c2990dca…) | ✅ PASS |
| `prisma generate` (with PRISMA_QUERY_ENGINE_LIBRARY / PRISMA_SCHEMA_ENGINE_BINARY env) | ✅ PASS, exit 0 |
| `prisma validate` | ✅ PASS — "The schema is valid" |
| `npm run build` | ✅ PASS, exit 0 (only warning: pre-existing Polaris CSS `@media print` esbuild warning, same as siblings) |
| Liquid schema JSON parse + all 7 settings referenced in the block | ✅ PASS |
| Extension TOML + app TOML parse (python tomllib) | ✅ PASS; name, handle, block_templates product/index/cart, empty client_id, scopes=read_products |
| `locales/en.default.json` JSON parse | ✅ PASS |
| `node --check` on `recently-viewed.js` | ✅ PASS |
| Git | ✅ init on `main`, author "Ali Haider <61613551+Alihaider0315@users.noreply.github.com>", clean tree, commit 0fe6482. **Not pushed** — no GitHub repo exists yet (push helper location not found this run; see below). |

## Honest limits

- **Not store-tested**: the widget's localStorage flow and products.js
  rendering have not yet run against a real theme/dev store.
  Dawn-style product pages are the design target.
- **Not pushed**: `push_tree.py` (used for the first 5 apps) was not found
  in the workspace this run (earlier `find` timed out on the large tree;
  targeted greps only found MEMORY.md mentions of the token name). GitHub
  repo creation + push for `Alihaider0315/recently-viewed-products` is
  pending — needs the helper or Ali in his Chrome.
- History is per-browser (a shopper on a new device starts empty);
  products removed from the store simply don't render.
- Before App Store submission: create the Partner app + set client_id,
  run full QA on the dev store (ali-apps-test), test multiple themes and
  mobile.
