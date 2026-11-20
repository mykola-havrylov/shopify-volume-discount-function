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

## Commands

```powershell
npm test                 # build the module, run all fixtures
npm run function:build   # shopify app function build
npm run function:run     # shopify app function run --json on every fixture
```
