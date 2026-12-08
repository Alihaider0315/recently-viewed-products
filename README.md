# Recently Viewed Products — Shopify App (MVP)

Remind shoppers of the products they already looked at — and bring them
back to buy. Merchants add one app block in the theme editor; shoppers see
their last-viewed products with image, price and a quick **Add to cart**,
on product, home and cart pages. Free, with no cookies and no tracking:
view history lives only in the shopper's own browser (localStorage).

Built by Ali Haider (Digitrix) from Shopify's official Remix app template.
App #6 in the Digitrix Shopify portfolio.

## Features (MVP)

- **Theme app extension** — `extensions/recently-viewed/`: a "Recently
  Viewed Products" app block for product, home and cart templates. Block
  settings: heading, max products shown (1–12), show price, show vendor,
  quick Add to cart toggle, Clear button toggle and an accent color.
- **Client-side, privacy-first** — the widget records product-page views in
  `localStorage` (max 20 handles, newest first, scoped per shop) and renders
  the last products by fetching each product's public
  `/products/<handle>.js` feed. No app proxy, no cookies, no personal data
  leaves the store, and the block hides itself until the shopper has viewed
  at least one product. Shoppers can clear their history with one tap.
- **Quick Add to cart** — posts the first available variant to
  `/cart/add.js` without leaving the page.
- **Admin settings page** — `/app/recently-viewed` (Polaris): per-shop
  default heading, product count, display toggles and accent color, stored
  in Prisma/SQLite (`RecentlyViewedSettings` model, one row per shop).
  Includes step-by-step usage instructions. The theme-editor block
  settings always win on the storefront; these are the merchant's saved
  defaults.
- **Scopes** — `read_products` only (see `shopify.app.toml`). The storefront
  widget needs no API access at all; it works on public storefront data.

## How the storefront widget works

1. On a product page, the block records the product handle in localStorage
   (`digitrix-rvp:<shop-domain>`, deduped, capped at 20, newest first).
2. Wherever the block is placed, it reads that history, excludes the product
   currently being viewed, and fetches the remaining handles (up to the
   block's max) from `/products/<handle>.js` in parallel.
3. It renders a horizontal scroll-snap row of cards: image, vendor
   (optional), title, price (formatted with the shop's money format) and a
   quick Add to cart button for the first available variant.
4. The widget re-initialises on Shopify's `shopify:section:load` event, so
   it survives theme-editor re-renders.

> MVP limits: history is per-browser (a shopper on a new device starts
> empty); products removed from the store simply don't render; the block
> shows only products the shopper viewed while the app was installed.

## Setup (local development)

You need a **free Shopify Partner account** (partners.shopify.com) and a
development store.

```bash
npm install
# Link to the Partner app once it exists (client_id in shopify.app.toml is
# intentionally empty until then):
npx shopify app config link
npx shopify app dev
```

`shopify app dev` will prompt to create/link the app, set the app URL, and
install it on your dev store. Then:

1. Open the app in the store admin — review **Recently viewed settings**.
2. Go to **Online Store → Themes → Customize**, open a **Product**
   template, add the **Recently Viewed Products** block, and save.
3. Visit a few products on the storefront, then check the block — your
   viewed products appear with a quick Add to cart.

## Project layout

- `app/routes/app.recently-viewed.tsx` — admin settings page (Polaris + Prisma).
- `app/routes/app._index.tsx` — admin home / quick start.
- `prisma/schema.prisma` — `Session` (template) + `RecentlyViewedSettings` models.
- `extensions/recently-viewed/` — theme app extension (Liquid block + JS/CSS).
- `shopify.app.toml` — app config: name, `read_products` scope, webhooks
  (`app/uninstalled`, `app/scopes_update`) + the three GDPR compliance
  webhooks with handlers (`customers/data_request`, `customers/redact`,
  `shop/redact`).

## Before App Store submission

- Create the Partner app and fill in `client_id` (or `shopify app config link`).
- Test against several themes (Dawn, Craft, Sense…) and on mobile.
- Verify the block on product, home and cart templates.

---

## Built by Ali Haider

Senior Full Stack Developer & WordPress expert from Karachi — founder of [Digitrix](https://digitrix.net) and [ToolsVato](https://toolsvato.com). 48+ live projects (24 WordPress/Shopify + 24 JavaScript/MERN), 7 free Shopify apps.

Hire me / see the full portfolio: [alihaiderdev.netlify.app](https://alihaiderdev.netlify.app/?utm_source=github&utm_medium=referral)
