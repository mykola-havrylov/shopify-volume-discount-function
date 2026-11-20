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

For every fixture the test checks that the input query is valid against `schema.graphql`. It also checks that the input and the expected output match the schema, then runs the module and compares the output.

| Fixture                            | Target                                         | Expected output      |
| ---------------------------------- | ---------------------------------------------- | -------------------- |
| `cart-lines-empty-cart.json`       | `cart.lines.discounts.generate.run`            | `{"operations": []}` |
| `delivery-options-empty-cart.json` | `cart.delivery-options.discounts.generate.run` | `{"operations": []}` |

## Commands

```powershell
npm test                 # build the module, run all fixtures
npm run function:build   # shopify app function build
npm run function:run     # shopify app function run --json on every fixture
```
