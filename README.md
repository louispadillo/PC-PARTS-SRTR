# SRTR

A pretend PC parts shop built with React, TypeScript and Vite for a school assignment. Users can browse by category, search, add parts to a cart and go through a mock checkout. No real transactions take place.

## Getting started

```sh
npm install
npm run dev
```

The first `npm run dev` or `npm run build` downloads the [PCPartPicker Parts Dataset](https://huggingface.co/datasets/Doshiba/pcpartpicker-parts-dataset) (about 26 MB) and generates the catalog in `public/data/`. Run `npm run catalog` to refresh it.

`npm run build` type-checks and builds. `npm run lint` runs oxlint.

## Pages

- **Home** (`/`): category bar, search with live suggestions, and the product grid. The search and category are kept in the URL (`/?q=9070&category=gpu`), so the header search works from every page.
- **Cart sidebar** (`src/components/CartDrawer.tsx`): opens when a product is added or the header cart is clicked. Quantity stepper, remove, free shipping progress, subtotal and the checkout button. Focus trap, `Esc` to close, scroll lock, and focus goes back to the button that opened it. There is no separate cart page.
- **Checkout** (`/checkout`): contact, delivery and card fields with formatting and inline validation (email, Luhn, expiry, CVC length, required fields, focus on the first error). An empty cart redirects to the home page. Promo codes are entered here, next to the order summary. The header swaps the cart for a "Back to Home" link.
- **Confirmation** (`/order/SR-XXXXXX`): receipt, delivery window in business days, card ending, totals. Survives a refresh in the same tab.

## Demo values

- Promo codes: `SRTR10` (10% off) and `FREESHIP` (free shipping).
- Test card: `4242 4242 4242 4242`, any future expiry, any 3-digit CVC.
- Shipping: $12.99 flat, free over $900. Promotions and thresholds live in `src/lib/pricing.ts`.
- Stock: the dataset has no stock levels, so every part allows up to 10 per order (`DEFAULT_STOCK` in `src/data/catalog.ts`).

## Data

`scripts/build-catalog.mjs` turns the dataset (one JSON Lines file) into:

- `public/data/categories.json`: the 8 shop categories with product counts
- `public/data/featured.json`: a mix of current parts, shown on the home page
- `public/data/categories/<id>.json`: every product in a category

| Shop category    | Dataset category      |
| ---------------- | --------------------- |
| Processing Units | `cpu`                 |
| Graphics Cards   | `video-card`          |
| Motherboards     | `motherboard`         |
| Memory           | `memory`              |
| Storage          | `internal-hard-drive` |
| Power Supplies   | `power-supply`        |
| Cooling          | `cpu-cooler`          |
| Computer Cases   | `case`                |

How the script processes the data:

- **Images:** parts without a real product image are left out (about 9,650). Images load directly from PCPartPicker's and Amazon's servers.
- **Names:** many dataset names are short (a GPU is just "Gigabyte GAMING OC"), so the script adds specs such as the chip, capacity, speed, wattage and color. Listings that end up with the same name are merged into one product.
- **Prices:** about 1 in 6 parts has a real EUR price, converted to USD at 1.17. The rest get a stable made-up price estimated from their specs. About 12% of products get a "Low Price" sale price.

The dataset is MIT-licensed and was scraped from PCPartPicker. Product images belong to their owners. They are used here only for a non-commercial school project.

### Catalog and cart

The catalog (`src/data/catalog.ts`) uses dollar prices. The cart, checkout and orders use integer cents (`Product` in `src/types.ts`). `toCartProduct()` converts one into the other when a part is added to the cart.

Each cart line stores a snapshot of its product, so the cart doesn't have to load the whole catalog to show what's in it. The cart and promo code are saved in `localStorage` (`srtr.cart.v2`) and the last order in `sessionStorage`. Card data is never stored.

## Where things are

```
scripts/        build-catalog.mjs (dataset -> public/data)
src/
  cart/         context, reducer, localStorage restore
  components/   header, search bar, category bar, product grid and card, cart drawer, fields
  data/         catalog client, search, sort and filters
  hooks/        product loading and search suggestions
  lib/          money formatting, pricing, validation, order helpers
  pages/        home, cart, checkout, confirmation, 404
  types.ts      Product, CartLine, Totals, Order, Address
```

## Design

The home page, header and search bar follow the SRTR Figma file. The cart sidebar and checkout page follow the Figma too. The checkout form fields keep the purchase flow's original look.

## Not included

No backend, auth, inventory reservation or real payment. "Place order" waits 900 ms and writes the order to `sessionStorage`; the comment in `CheckoutPage.tsx` marks the spot for the real request.
