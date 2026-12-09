# Shopify Volume Discount Function

An extension-only Shopify app with a TypeScript Discount Function for tiered volume discounts: one discount gives 10% off from 2 items, 15% from 4 and 20% plus free shipping from 6 for products in a collection. Merchants edit the tiers on the discount page, and shoppers see them on the product page.

Live demo: [volume-discount-demo-fkoessif.myshopify.com](https://volume-discount-demo-fkoessif.myshopify.com)

Storefront password: `euwuld`

![Product page with the tier table: the quantity goes from 1 to 6 and the 20% row is highlighted; the cart shows "Volume tier 3: 20% off" and checkout shows $38.40 with free shipping](docs/media/volume-discount-demo.gif)

Six units of a tea from the Volume deal collection reach tier 3: 20% off and free shipping. Recorded on the development store with app version `volume-discount-4`; checkout was stopped before payment. Measured results are in [docs/testing.md](docs/testing.md#manual-end-to-end-checks).

Mistvale Tea is a fictional store: products, prices and descriptions are invented, and the product images are AI-generated ([docs/ai-assets.md](docs/ai-assets.md)).

## Why not native discounts

Shopify can approximate tiers with several automatic "Amount off products" discounts, each with a minimum quantity of items ([Amount off discounts](https://help.shopify.com/en/manual/discounts/discount-types/percentage-fixed-amount)). This app replaces that setup with one discount:

| Native discounts                                                                                                                                                                                              | This app                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| One automatic discount per tier; a store can have at most 25 active automatic discounts, app discounts included ([Discount combinations](https://help.shopify.com/en/manual/discounts/discount-combinations)) | One discount with up to 5 tiers                                                                              |
| Each discount is one type: amount off, buy X get Y or free shipping ([Discount types](https://help.shopify.com/en/manual/discounts/discount-types))                                                           | One function returns a product discount and, from a chosen tier, free shipping                               |
| The Liquid `product` object has no discount rules, so a theme can't read the tiers from the discounts ([product](https://shopify.dev/docs/api/liquid/objects/product))                                        | A product page block shows the tiers from the same configuration and highlights the one the quantity reaches |
| Tiers are edited as separate discounts                                                                                                                                                                        | One settings form on the discount page, validated by the same rules the function uses                        |

Shopify Functions replace Shopify Scripts for custom discount logic; Scripts stopped running on June 30, 2026 ([changelog](https://shopify.dev/changelog/shopify-scripts-will-be-deprecated-on-june-30-2026)).

## How it works

```
Discount page (admin): volume-discount-settings, validated with shared/config.ts
  │
  ├─► discount metafield $app:function-configuration
  │     └─► checkout: volume-discount function (Discount Function API 2026-10)
  │           cart.lines.discounts.generate.run            → % off every eligible line
  │           cart.delivery-options.discounts.generate.run → free shipping from the chosen tier
  │
  └─► app-data metafield volume_discount.storefront_config
        └─► product page: volume-tiers-block (Liquid, app.metafields)
```

| Part                                  | Type                                                                  | Role                                                                                                       |
| ------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `extensions/volume-discount`          | Shopify Function, TypeScript compiled to WebAssembly                  | Sums the eligible quantity in one pass, picks the highest reached tier, returns the discount operations    |
| `extensions/volume-discount-settings` | Admin UI extension, `admin.discount-details.function-settings.render` | Collections, tiers and free shipping on the discount page; aborts the save if either metafield write fails |
| `extensions/volume-tiers-block`       | Theme app extension, app block for product templates                  | "Buy more, save more" table; renders nothing for products outside the configured collections               |
| `extensions/app-home`                 | App Home UI extension                                                 | A single static page that points to Discounts                                                              |
| `shared/config.ts`                    | TypeScript module                                                     | One configuration validator for the function and the settings extension                                    |

The app has no backend: all parts are extensions hosted by Shopify. Configuration lives on each discount, and the product page reads a copy in an app-data metafield because the Liquid discount objects have no metafields ([discount_application](https://shopify.dev/docs/api/liquid/objects/discount_application)). Combinations with other discounts are set on the discount itself. The reasons and rejected alternatives are in [docs/decisions.md](docs/decisions.md).

Configuration example:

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

A missing or invalid configuration returns no operations, so checkout is never blocked. Every rule and error code is in [docs/function.md](docs/function.md).

## Limits and measured cost

JavaScript functions run more instructions than Rust, so the cost is measured on the largest cart the base limits apply to: 200 lines.

| Fixture                           |    Instructions | Limit      |
| --------------------------------- | --------------: | ---------- |
| `cart-lines-200-lines.json`       |       7,049,154 | 11,000,000 |
| `delivery-options-200-lines.json` |       4,101,803 | 11,000,000 |
| Fixtures of up to four lines      | 316,507–656,879 | 11,000,000 |

Measured with `shopify app function run --json` (Shopify CLI 5.2.2, 2026-12-08). The Wasm module is 7,088 bytes against a 256 KiB limit, and each input query costs 9 of 30 points. `npm test` fails when a fixture goes over 8,000,000 instructions or the input and output size limits. All fixtures and where the instructions go: [docs/limits.md](docs/limits.md).

## Tests

- 48 tests for the function: the configuration validator and 18 fixtures run through the built Wasm module, each checked against the API schema and the budgets.
- 8 tests for the settings form logic.
- CI runs formatting, lint, type checks, tests and the function build on every pull request.
- Manual end-to-end checks in checkout: every tier, free shipping, a cart with ineligible products, and a discount code with and without combinations.

Details: [docs/testing.md](docs/testing.md).

## Run it on your own store

Requirements: Node.js 22.12 or later, Shopify CLI, and a dev store on the Shopify Plus plan. Custom apps with Function APIs work only on Plus stores ([Function APIs](https://shopify.dev/docs/api/functions/2026-10)); dev stores can use the Plus plan at no cost.

`shopify.app.toml` points to the demo app, so link the project to an app of your own in your Dev Dashboard with `shopify app config link` before deploying.

```powershell
npm ci
npm test
shopify app config link
shopify app deploy
```

1. Optional demo catalog: create a separate Dev Dashboard app with the scopes `write_products`, `write_files`, `write_publications` and `write_online_store_navigation`, copy `.env.example` to `.env`, fill it in and run `npm run catalog:seed`, then `npm run catalog:verify`. [docs/decisions.md](docs/decisions.md#4-catalog-seeded-by-script-through-a-separate-dev-dashboard-app) explains why the seed uses its own app.
2. In the admin, open Discounts → Create discount → Volume discount, choose the collections and tiers and save.
3. In the theme editor, add the "Buy more, save more" block to the product template.

Create the discount and add the block after deploying, with no development preview active. A discount or block created while `shopify app dev` runs is tied to the preview and stops working when the preview is cleaned.

## Limitations

- The product page shows the tiers of the last saved volume discount. Deleting or deactivating that discount does not clear them, because the app has no backend that receives discount events.
- The settings form writes the product page copy when it submits, before Shopify saves the discount. If the discount then fails to save, the block already shows the new tiers.
- The block checks collections published to the Online Store; the function counts membership in any channel. A collection that is not published there gets the discount at checkout but shows no table.
- The highlight follows the quantity in the product form, not the items already in the cart.
- Up to 5 tiers and 100 collections per discount.
- Shipping discounts apply to every delivery group once the free shipping tier is reached.

## Repository

```
extensions/   function, settings extension, product page block, App Home
shared/       configuration validator used by the function and the settings extension
scripts/      catalog seed and verify, function run on fixtures
data/         demo catalog and image descriptions
docs/         decisions, function, limits, testing, provenance
```

## License and provenance

Own code is under the [MIT License](LICENSE). Code that started from Shopify templates is listed in [docs/third-party-assets.md](docs/third-party-assets.md), npm packages in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and the product images in [docs/ai-assets.md](docs/ai-assets.md).
