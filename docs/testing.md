# Testing

## Test runner

Vitest, the runner that ships with the Shopify Discount Function template. Tests use `@shopify/shopify-function-test-helpers`, also from the template, to build the Wasm module and run it on JSON fixtures.

## Unit tests

`extensions/volume-discount/tests/config.test.ts` covers the configuration validator in `shared/config.ts`: a valid configuration, every error code, the boundary values and the ignored keys.

## Fixtures

`extensions/volume-discount/tests/fixtures/*.json`, one file per case:

```json
{
  "payload": {
    "export": "cart-lines-discounts-generate-run",
    "target": "cart.lines.discounts.generate.run",
    "input": {},
    "output": {}
  }
}
```

For every fixture the test checks that the input query is valid against `schema.graphql`. It also checks that the input and the expected output match the schema, then runs the module and compares the output. Each run must also stay within the instruction budget, the input size limit and the output size limit in [`limits.md`](limits.md).

All fixtures use the configuration from `docs/function.md` (tiers 2+ 10%, 4+ 15%, 6+ 20%, free shipping from tier 3) unless the case says otherwise. Fixtures contain synthetic IDs only.

Product discount, `cart.lines.discounts.generate.run`:

| Fixture                                 | Case                                                              | Expected                           |
| --------------------------------------- | ----------------------------------------------------------------- | ---------------------------------- |
| `cart-lines-empty-cart.json`            | No lines, no configuration                                        | no operations                      |
| `cart-lines-no-config.json`             | 6 eligible units, metafield missing                               | no operations                      |
| `cart-lines-invalid-config.json`        | Tiers not ascending                                               | no operations                      |
| `cart-lines-product-class-off.json`     | Discount without the Product class                                | no operations                      |
| `cart-lines-below-first-tier.json`      | 1 eligible unit plus 3 units outside the collection               | no operations                      |
| `cart-lines-tier-1-boundary.json`       | Exactly 2 eligible units                                          | tier 1, 10% on the line            |
| `cart-lines-tier-2-two-variants.json`   | 3 × 50 g and 2 × 100 g of one tea, 5 units                        | tier 2, 15% on both lines          |
| `cart-lines-tier-3.json`                | 6 eligible units                                                  | tier 3, 20% on both lines          |
| `cart-lines-mixed-cart.json`            | 3 eligible units, a line outside the collection, a custom product | tier 1, 10% on eligible lines only |
| `cart-lines-fractional-percentage.json` | Single tier of 12.5%                                              | `"12.5"` passed through            |
| `cart-lines-200-lines.json`             | 200 lines, 150 eligible                                           | tier 3, 20% on 150 lines           |

Free shipping, `cart.delivery-options.discounts.generate.run`:

| Fixture                                          | Case                                        | Expected                  |
| ------------------------------------------------ | ------------------------------------------- | ------------------------- |
| `delivery-options-empty-cart.json`               | No lines, no configuration                  | no operations             |
| `delivery-options-no-config.json`                | Tier 3 quantity, metafield missing          | no operations             |
| `delivery-options-shipping-class-off.json`       | Discount without the Shipping class         | no operations             |
| `delivery-options-free-shipping-off.json`        | Tier 3 reached, `freeShippingFromTier` null | no operations             |
| `delivery-options-tier-below-free-shipping.json` | Tier 2 reached, free shipping from tier 3   | no operations             |
| `delivery-options-free-shipping.json`            | Tier 3 reached, two delivery groups         | 100% off both groups      |
| `delivery-options-200-lines.json`                | 200 lines, three delivery groups            | 100% off all three groups |

## Manual end-to-end checks

Run on 2026-12-08 on the development store with app version `volume-discount-4`, released with Shopify CLI 5.2.2, with no development preview active. Discount "Volume deal tiers" (an automatic app discount on the released function): collection Volume deal, tiers 2+ 10%, 4+ 15%, 6+ 20%, free shipping from tier 3. Carts were opened with cart permalinks and checked on the checkout page with a US address, before payment; no orders were placed. Prices: Assam Breakfast 50 g $8.00, 100 g $14.00 (in Volume deal); Gunpowder Green 50 g $7.00 (not in Volume deal). Shipping rates: Standard $8.00, Express $15.00.

| Cart                                                        | Checkout result                                                                                       |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1 × Assam 50 g                                              | No discount. Subtotal $8.00, Standard shipping $8.00, total $16.00                                    |
| 2 × Assam 50 g                                              | "Volume tier 1: 10% off" −$1.60. Subtotal $14.40, total $22.40                                        |
| 2 × Assam 50 g, 2 × Assam 100 g                             | "Volume tier 2: 15% off" on both variants, −$2.40 and −$4.20. Subtotal $37.40, total $45.40           |
| 6 × Assam 50 g                                              | "Volume tier 3: 20% off" −$9.60, "Volume tier 3: free shipping" on Standard and Express. Total $38.40 |
| 2 × Assam 50 g, 3 × Gunpowder 50 g                          | Tier 1 from the 2 eligible units: −$1.60 on Assam only, Gunpowder $21.00 at full price. Total $43.40  |
| 6 × Assam 50 g, code `TEA5` (5% off order), no combinations | Checkout rejects the code: "TEA5 couldn't be used with your existing discounts." Tier 3 stays         |
| 6 × Assam 50 g, code `TEA5`, combinations on both discounts | Tier 3 −$9.60, free shipping, `TEA5` −$1.92 (5% of $38.40). Total $36.48                              |

For the combined case, `TEA5` was set to combine with product and shipping discounts, and "Volume deal tiers" to combine with order discounts.

The theme cart page shows the same product discount before checkout: 6 × Assam 50 g appears as "Volume tier 3: 20% off", $6.40 instead of $8.00 per unit, estimated total $38.40.

Product page block on the Horizon theme, checked in the theme editor and on the storefront at 1523 px and 390 px wide, and again at 1280 px with the block assets served from `volume-discount-4`:

- An Assam Breakfast page shows the tier table with "Free shipping" on the 6+ row; a Gunpowder Green page renders no table.
- The plus and minus buttons and typing into the quantity field move the highlight: 2 → 10%, 4 → 15%, 5 → 15%, 6 and 7 → 20%. No console errors.
- At 390 px the table is 348 px wide, with no horizontal scrolling.

Accessibility:

- Product page block: a `<table>` with a `<caption>` and column headers; the reached tier is marked with `aria-current` and shown in bold with a background, not by color alone.
- Discount settings: every field has a visible label with the tier number, icon buttons have accessible labels, and Tab moves through each tier's quantity, discount and remove button in order with a visible focus ring.

## Commands

```powershell
npm test                 # build the module, run all fixtures
npm run function:build   # shopify app function build
npm run function:run     # shopify app function run --json on every fixture
```
