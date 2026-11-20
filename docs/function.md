# Discount function

The `volume-discount` function implements the Discount Function API `2026-10` with two run targets:

| Target                                         | Export                                         | Discount class |
| ---------------------------------------------- | ---------------------------------------------- | -------------- |
| `cart.lines.discounts.generate.run`            | `cart-lines-discounts-generate-run`            | Product        |
| `cart.delivery-options.discounts.generate.run` | `cart-delivery-options-discounts-generate-run` | Shipping       |

## Configuration

Each discount stores its configuration as JSON in the discount metafield `$app:function-configuration`, declared in `shopify.app.toml` as `[discount.metafields.app.function-configuration]` with type `json`.

```json
{
  "collectionIds": ["gid://shopify/Collection/1001"],
  "tiers": [
    { "minQuantity": 2, "percentage": 10 },
    { "minQuantity": 4, "percentage": 15 },
    { "minQuantity": 6, "percentage": 20 }
  ],
  "freeShippingFromTier": 3
}
```

| Key                    | Type                                   | Meaning                                                                                  |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------- |
| `collectionIds`        | array of collection GIDs               | Products in any of these collections count towards the tiers.                            |
| `tiers`                | array of `{ minQuantity, percentage }` | A tier applies when the total quantity of eligible lines reaches `minQuantity`.          |
| `freeShippingFromTier` | 1-based tier number, `null` or missing | Shipping is free from this tier upwards. `null` or a missing key means no free shipping. |

Other keys are ignored. Combinations with other discounts are a setting of the discount itself, not of this configuration.

## Validation

`validateConfig` in `shared/config.ts` returns either the normalised configuration or a list of errors, each with a path (for example `tiers.1.percentage`) and a code.

| Rule                                                                                   | Error code                                           |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| The value is a JSON object                                                             | `not_an_object`                                      |
| `collectionIds` has 1 to 100 entries                                                   | `collections_missing`, `collections_too_many`        |
| Every collection ID matches `gid://shopify/Collection/<number>` and appears once       | `collection_invalid`, `collection_duplicate`         |
| `tiers` has 1 to 5 entries, each an object                                             | `tiers_missing`, `tiers_too_many`, `tier_invalid`    |
| `minQuantity` is an integer from 2 to 1000 and grows from tier to tier                 | `min_quantity_invalid`, `min_quantity_not_ascending` |
| `percentage` is a number above 0 and at most 100 and grows from tier to tier           | `percentage_invalid`, `percentage_not_ascending`     |
| `freeShippingFromTier` is `null`, missing, or an integer from 1 to the number of tiers | `free_shipping_tier_invalid`                         |

The limit of 100 collections matches the maximum length of a list input query variable. The rules are covered by `extensions/volume-discount/tests/config.test.ts`.

## Input queries

Top-level keys of the configuration metafield become input query variables (`input_variables` on each target in `shopify.extension.toml`). `collectionIds` is passed to `inAnyCollection`, so the function learns collection membership without reading collections itself.

`src/cart_lines_discounts_generate_run.graphql`:

```graphql
query CartInput($collectionIds: [ID!]) {
  cart {
    lines {
      id
      quantity
      merchandise {
        __typename
        ... on ProductVariant {
          product {
            inAnyCollection(ids: $collectionIds)
          }
        }
      }
    }
  }
  discount {
    discountClasses
    metafield(namespace: "$app", key: "function-configuration") {
      jsonValue
    }
  }
}
```

`src/cart_delivery_options_discounts_generate_run.graphql` selects the same lines without `id`, and `deliveryGroups { id }` instead.

### Query cost

The budget is 30 points per query.

| Selection                             | Lines target | Delivery target |
| ------------------------------------- | -----------: | --------------: |
| `lines.id`                            |            1 |               — |
| `lines.quantity`                      |            1 |               1 |
| `product.inAnyCollection`             |            3 |               3 |
| `deliveryGroups.id`                   |            — |               1 |
| `discount.discountClasses`            |            1 |               1 |
| `discount.metafield`                  |            3 |               3 |
| `__typename`, containers, `jsonValue` |            0 |               0 |
| **Total**                             |        **9** |           **9** |
