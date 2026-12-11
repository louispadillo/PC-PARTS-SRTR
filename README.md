# SRTR: cart and purchase flow

The cart and checkout slice of the SRTR store: add to cart, cart drawer, cart page,
checkout with validation, and the order confirmation. Built with React, TypeScript and
Vite, styled after the team's mockup.

The home/catalog page here is a stand-in. It exists so the flow has an entry point; the
real home page can replace it without touching the cart, checkout or order routes.

## Running it

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds. `npm run lint` runs oxlint.

## What is wired up

- **Add to cart** from any product card. The drawer opens with the new line, quantity is
  capped at the product's stock, and a second add of the same item bumps the quantity
  instead of creating a duplicate.
- **Cart drawer** (`src/components/CartDrawer.tsx`): focus trap, `Esc` to close, scroll
  lock, focus returned to the button that opened it. Empty state included.
- **Cart page** (`/cart`): quantity stepper, remove, promo code, free shipping progress,
  totals, checkout CTA.
- **Checkout** (`/checkout`): contact, delivery and card fields with formatting and
  inline validation (email, Luhn, expiry, CVC length, required fields, focus on the first
  error). Empty cart redirects back to `/cart`.
- **Confirmation** (`/order/SR-XXXXXX`): receipt, delivery window in business days,
  card ending, totals. Survives a refresh in the same tab.
- **Persistence**: cart and promo code in `localStorage` (`srtr.cart.v1`), last order in
  `sessionStorage`. Card data is never stored.

## Demo values

- Promo codes: `SRTR10` (10% off) and `FREESHIP` (free shipping).
- Test card: `4242 4242 4242 4242`, any future expiry, any 3-digit CVC.
- Shipping: $12.99 flat, free over $900. Promotions and thresholds live in
  `src/lib/pricing.ts`.

## Wiring the real catalog

Products live in `src/data/products.ts`. The file currently loads
`src/data/sampleProducts.ts` so the flow is demoable; set `useSamples` to `false` to see
the empty state, and delete the sample file once the real source is in place.

```ts
interface Product {
  id: string
  name: string
  brand: string
  category: string
  priceCents: number // integer cents, not dollars
  stock: number
  imageUrl?: string
  compareAtCents?: number
  badge?: string
}
```

Anything that produces this shape (API, CMS, JSON) works. The cart stores only
`{ productId, quantity }`, so product edits show up on the next load, and products that
disappear from the catalog are dropped from the stored cart.

If the real data uses a different shape, map it here instead of changing the components.

## Where things are

```
src/
  cart/         context, reducer, localStorage restore
  components/   header, drawer, line item, summary, fields, card
  data/         catalog source + sample rows
  lib/          money formatting, pricing, validation, order helpers
  pages/        catalog, cart, checkout, confirmation, 404
  types.ts      Product, CartLine, Totals, Order, Address
```

## Not included

No backend, auth, inventory reservation or real payment. "Place order" waits 900 ms and
writes the order to sessionStorage; the comment in `CheckoutPage.tsx` marks the spot for
the real request.
