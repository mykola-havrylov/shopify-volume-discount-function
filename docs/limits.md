# Limits

## Shopify Function limits

From [Function APIs](https://shopify.dev/docs/api/functions/2026-10), checked on 2026-11-19. The values apply to carts with up to 200 lines; above that, the instruction, input and output limits scale with the number of lines.

| Resource         | Limit      |
| ---------------- | ---------- |
| Wasm module size | 256 KiB    |
| Linear memory    | 10 MiB     |
| Instructions     | 11,000,000 |
| Input size       | 128 kB     |
| Output size      | 40 kB      |
| Input query cost | 30 points  |
| Network access   | none       |

## Budget enforced in CI

| Check                          | Budget    | Where                                                                       |
| ------------------------------ | --------- | --------------------------------------------------------------------------- |
| Instructions per fixture       | 8,000,000 | `INSTRUCTION_BUDGET` in `extensions/volume-discount/tests/function.test.ts` |
| Input size per fixture (JSON)  | 128,000 B | `INPUT_LIMIT_BYTES`, same file                                              |
| Output size per fixture (JSON) | 40,000 B  | `OUTPUT_LIMIT_BYTES`, same file                                             |

`npm test` runs every fixture through the built module and fails when a run goes over a budget. CI runs `npm test` on every pull request. The test helper reports the same instruction counts as `shopify app function run --json`.

The instruction budget is 73% of the limit and about 13% above the heaviest measured run. Why the budget is not lower is explained in [decision 8](decisions.md#8-instruction-budget-of-8-million).

## Measured

Shopify CLI 4.9.4, 2026-11-20. Instructions from `npm run function:run` (`shopify app function run --json`), sizes of the compact JSON. Wasm module: 7,088 bytes. Re-run with Shopify CLI 5.2.2 on 2026-12-08: the same module size, instruction counts and memory for every fixture.

| Fixture                                          | Instructions | Input, bytes | Output, bytes | Memory, KiB |
| ------------------------------------------------ | -----------: | -----------: | ------------: | ----------: |
| `cart-lines-200-lines.json`                      |    7,049,154 |       23,831 |         7,440 |       1,408 |
| `cart-lines-mixed-cart.json`                     |      656,879 |          730 |           266 |       1,280 |
| `cart-lines-tier-2-two-variants.json`            |      617,994 |          521 |           266 |       1,280 |
| `cart-lines-tier-3.json`                         |      617,014 |          521 |           266 |       1,280 |
| `cart-lines-tier-1-boundary.json`                |      581,347 |          405 |           219 |       1,280 |
| `cart-lines-fractional-percentage.json`          |      539,157 |          342 |           223 |       1,280 |
| `cart-lines-below-first-tier.json`               |      526,304 |          522 |            17 |       1,280 |
| `cart-lines-invalid-config.json`                 |      475,110 |          371 |            17 |       1,280 |
| `cart-lines-product-class-off.json`              |      363,648 |          395 |            17 |       1,280 |
| `cart-lines-no-config.json`                      |      338,696 |          207 |            17 |       1,280 |
| `cart-lines-empty-cart.json`                     |      316,507 |           92 |            17 |       1,280 |
| `delivery-options-200-lines.json`                |    4,101,803 |       17,287 |           361 |       1,344 |
| `delivery-options-free-shipping.json`            |      631,702 |          562 |           300 |       1,280 |
| `delivery-options-tier-below-free-shipping.json` |      508,309 |          435 |            17 |       1,280 |
| `delivery-options-free-shipping-off.json`        |      490,798 |          438 |            17 |       1,280 |
| `delivery-options-shipping-class-off.json`       |      371,645 |          424 |            17 |       1,280 |
| `delivery-options-no-config.json`                |      344,614 |          237 |            17 |       1,280 |
| `delivery-options-empty-cart.json`               |      320,629 |          112 |            17 |       1,280 |

## Where the instructions go

Measured on `cart-lines-200-lines.json` (200 lines, 150 eligible):

| Run                                                              | Instructions |
| ---------------------------------------------------------------- | -----------: |
| Same input, discount without the Product class (returns at once) |    3,938,733 |
| Full run, 150 lines discounted                                   |    7,049,154 |

The JavaScript engine spends most of the instructions reading the input and writing the output, not in the tier logic. The early-return run reads the 200-line input and does nothing else. The full run adds one pass over the lines and an output with 150 cart line targets; the schema accepts only `cartLine` targets for a product discount, so the output cannot be smaller.

Two changes lowered the full run before the budget was set: one pass over the lines instead of two (8.27 million to 7.76 million), and `inAnyCollection` on `ProductVariant` instead of on `Product`, which removes one nested object per line from the input (7.76 million to 7.05 million).
