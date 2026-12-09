# Decisions

Sources checked on 2026-11-19.

## 1. TypeScript instead of Rust for the function

**Decision.** The Discount Function is written in TypeScript from the official `typescript` flavor of the Discount Function template.

**Why.**

- Shopify supports JavaScript and TypeScript for Functions. Shopify CLI bundles the code with esbuild and compiles it to WebAssembly with Javy. Input types are generated from the input query ([JavaScript for Functions](https://shopify.dev/docs/apps/build/functions/programming-languages/javascript-for-functions)).
- The same page says JavaScript functions reach instruction limits sooner than Rust and that "Shopify strongly recommends Rust". The Javy-built module has no JavaScript engine of its own. It is linked to the engine at runtime, and the engine interprets the code, so the same logic runs more instructions than in Rust ([Optimize instruction counts](https://shopify.dev/docs/apps/build/functions/optimize-instruction-counts)).
- A tiered volume discount needs a single pass over cart lines: sum the quantity of eligible lines, pick a tier, return one product discount and, when the tier includes it, one shipping discount. The work grows linearly with the number of lines.
- The limit for carts of up to 200 lines is 11 million instructions ([Function APIs](https://shopify.dev/docs/api/functions/2026-10)). The choice holds only while the count measured with `shopify app function run --json` on a 200-line cart stays inside the budget that CI enforces.
- Measured (Shopify CLI 4.9.4, 2026-11-20): 7,049,154 instructions on the 200-line cart and 316,000 to 660,000 on the fixtures of up to four lines. All results are in [`limits.md`](limits.md); the budget is decision 8.

**Rejected alternative: Rust.** Lower instruction counts, but it adds a second toolchain for logic that does not need it. Migrating to Rust is the path if the logic grows or the measured count approaches the budget. Shopify documents a migration inside the same extension ([Optimize instruction counts](https://shopify.dev/docs/apps/build/functions/optimize-instruction-counts)).

## 2. Extension-only app

**Decision.** The app is made of extensions only and has no developer-hosted backend. It was created with `shopify app init --template none`.

**Why.**

- Extension-only apps are hosted by Shopify. Shopify Functions and admin UI extensions are listed as compatible extension types ([Build an extension-only app](https://shopify.dev/docs/apps/build/app-extensions/build-extension-only-app)).
- The function needs no network access, and its configuration lives in a discount metafield. No part of the app needs a server.
- The template includes an App Home UI extension (`admin.app.home.render`) by default. It renders the app's page in the admin from Shopify hosting, with no backend ([Build an App Home UI extension](https://shopify.dev/docs/apps/build/app-home/app-home-ui-extensions)). It is kept as a single static page.
- Extension-only apps can only be installed with custom distribution, which fits a single demo store.

**Rejected alternative: React Router app with a hosted App Home.** It needs hosting, sessions and a database for features this app does not have.

## 3. Dev store on the Shopify Plus plan

**Decision.** The demo store is a dev store created in the Dev Dashboard with the Shopify Plus plan selected.

**Why.**

- "Only stores on a Shopify Plus plan can use custom apps that contain Shopify Function APIs" ([Function APIs](https://shopify.dev/docs/api/functions/2026-10), [About Shopify Functions](https://shopify.dev/docs/apps/build/functions)). An extension-only app is a custom-distribution app.
- Dev stores can be created with the Basic, Grow, Advanced or Plus plan at no cost ([Dev stores](https://shopify.dev/docs/apps/build/stores/development-stores)). The Plus plan gives the store the same Function availability as a production Plus store.

**Rejected alternative: a dev store on a non-Plus plan.** A custom app with a Function API would not be available there.

## 4. Catalog seeded by script through a separate Dev Dashboard app

**Decision.** Products, variants, images, collections and menus are created by `npm run catalog:seed` from `data/products.csv`, the image plan in `data/images/` and `scripts/src/catalog.js`. `npm run catalog:verify` checks the store against the same files. The scripts authenticate as a separate Dev Dashboard app with the scopes `write_products`, `write_files`, `write_publications` and `write_online_store_navigation`.

**Why.**

- The demo store can be rebuilt identically, and every test cart refers to products and collections that exist in the files.
- The scripts use the client credentials grant: the app exchanges its client ID and secret for an access token at run time, and the token stays in memory. The grant works only when the app and the store belong to the same Dev Dashboard organization ([Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant)).
- The Admin API version is pinned to `2026-10`, and the client fails when Shopify serves a different version ([API versioning](https://shopify.dev/docs/api/usage/versioning)).
- Writes are idempotent. Products are saved with [`productSet`](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/productSet) keyed by handle, and collections are looked up by handle before [`collectionCreate`](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/collectionCreate). Images are matched by alt text and uploaded through [`stagedUploadsCreate`](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/stagedUploadsCreate) only when missing. Menus are updated with [`menuUpdate`](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/menuUpdate) only when their items differ, and [`menuCreate`](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/menuCreate) is used only when a handle is missing.
- Collections are automated, so membership follows the CSV. `Volume deal` uses the `volume-deal` tag, so the discount's eligible products are changed by editing tags, not collection rules.

**Rejected alternative: the scopes on the `volume-discount` app.** The discount app needs none of these scopes. Granting them would give the installed app write access to products, files and navigation only for the sake of a seed script.

## 5. Inventory is not tracked

**Decision.** Every variant is created with inventory tracking off, and `catalog:verify` fails if a variant is tracked or not available for sale.

**Why.** Test carts must never run into a sold-out variant, and large test quantities must stay possible without restocking.

## 6. Configuration in a discount metafield

**Decision.** Each discount stores its configuration as JSON in its own metafield `$app:function-configuration`. The metafield definition is declared in `shopify.app.toml`. Both run targets read the metafield in their input query, and the same metafield supplies the `$collectionIds` input query variable through `input_variables` on each target.

**Why.**

- The tiers belong to a discount: two discounts can target different collections with different tiers. Shopify's discount UI tutorial stores the function configuration in a JSON metafield on the discount and declares its definition under `[discount.metafields.app.<key>]` in `shopify.app.toml` ([Build a discounts UI with admin UI extensions](https://shopify.dev/docs/apps/build/discounts/build-ui-extension)).
- Each top-level key of the JSON metafield becomes an input query variable, so `collectionIds` feeds `inAnyCollection(ids: $collectionIds)` without a second metafield. Variables are set per target with `input_variables`; the extension-level `[extensions.input.variables]` block is deprecated, and the two forms can't be combined ([Use variables in input queries](https://shopify.dev/docs/apps/build/functions/input-queries/use-variables-input-queries)).
- One metafield costs 3 points of the 30-point input query budget. Each run target's query costs 9 points in total (see `docs/function.md`) ([Function APIs: input query limits](https://shopify.dev/docs/api/functions/2026-10#input-query-limits)).
- When the metafield is missing, every variable is `null`, so `inAnyCollection` is `false` for every line, and the validator rejects the missing configuration (`not_an_object`).
- The configuration rules live in one module, `shared/config.ts`, written for both the function and the admin settings extension, so the rules a merchant sees and the rules checkout applies cannot drift apart.

**Rejected alternative: an app-owned metaobject (`$app:…`).** A function can read `$app` metaobjects in its input query ([About metaobjects](https://shopify.dev/docs/apps/build/metaobjects)). A metaobject holds store-wide data, not settings of one discount. It also costs more: 1 point for the metaobject and 3 points for each `field(key:)`, against 3 points for one metafield.

## 7. Discount combinations stay on the discount

**Decision.** The function configuration has no `combinesWith` setting. Combinations with other product, order and shipping discounts are set on the discount itself.

**Why.** `combinesWith` is a field of the app discount (`DiscountAutomaticApp`, `DiscountCodeApp`) that Shopify evaluates; the function input does not contain it ([DiscountAutomaticApp](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/DiscountAutomaticApp)). A copy in the function configuration would be a second source of truth that the function never reads.

## 8. Instruction budget of 8 million

**Decision.** Every fixture must run within 8,000,000 instructions, 73% of the 11 million limit. `npm test` fails above it, and CI runs `npm test` on every pull request.

**Why.**

- The heaviest workload Shopify applies the base limits to is a cart of 200 lines. On that cart, with 150 lines discounted, the function runs 7,049,154 instructions; the fixtures of up to four lines take 316,000 to 660,000 ([`limits.md`](limits.md)).
- Most of the 200-line cost is the JavaScript engine reading the input and writing the output. The same input with an immediate return already takes 3,938,733 instructions, and the output must name every discounted line, because a product discount accepts only `cartLine` targets.
- A budget of about 50% would require Rust, which decision 1 rejects while the logic stays a single pass. The 8 million budget keeps about 13% above the heaviest measured run, so a change that makes the per-line work noticeably heavier fails CI.
- Shopify recommends Rust for functions that need lower instruction counts and documents migrating inside the same extension ([Optimize instruction counts](https://shopify.dev/docs/apps/build/functions/optimize-instruction-counts)). That is the path if the logic grows or the budget is reached.

**Rejected alternatives.** Migrating to Rust now: a second toolchain, and the validator would have to exist twice, in TypeScript for the admin extension and in Rust for the function. Measuring the budget only on smaller carts: the 200-line cart is the case the base limits are defined for.

## 9. Admin settings extension saves through the discount form

**Decision.** The `volume-discount-settings` admin UI extension renders on the discount details page (`admin.discount-details.function-settings.render`) and is linked to the function with `[extensions.ui] handle` in the function's `shopify.extension.toml`. On save it sorts the tiers, validates them with `shared/config.ts` and writes the configuration with `applyMetafieldChange`. It keeps the discount classes at Product, plus Shipping only while free shipping is on.

**Why.**

- The settings form is part of the discount page: the admin waits for the promise passed to `event.waitUntil` in `onSubmit` and aborts the whole save, showing the error message, when the promise rejects ([FunctionSettings](https://shopify.dev/docs/api/admin-extensions/2026-10/web-components/forms/function-settings)). Invalid settings never reach the metafield the function reads.
- `shopify.discounts.updateDiscountClasses` sets the classes from the extension ([Discount Function Settings API](https://shopify.dev/docs/api/admin-extensions/2026-10/target-apis/contextual-apis/discount-function-settings-api)). The function returns no operations for a class that is off, so keeping Shipping off without free shipping avoids an empty shipping candidate on every run.
- A hidden text field holds the serialized form state, so adding or removing a tier or a collection marks the form as changed, as in Shopify's discount UI tutorial ([Build a discounts UI with admin UI extensions](https://shopify.dev/docs/apps/build/discounts/build-ui-extension)).
- The app requests two access scopes. `read_products` covers the collection titles and the collection picker. `write_discounts` is required by Shopify CLI for the `[discount.metafields.app.function-configuration]` definition in `shopify.app.toml`: `shopify app dev` fails with "[discount]: Requires the following access scope: write_discounts" without it (Shopify CLI 5.2.1). Admin GraphQL requests from the extension run in online mode with the signed-in staff member's permissions ([Admin UI extensions: direct API access](https://shopify.dev/docs/api/admin-extensions/2026-10#direct-api-access)).

**Rejected alternative: an App Home settings page.** It would have to find and update discounts through the Admin API, outside the page where merchants create the discount.

## 10. Product page tiers in an app-data metafield

**Decision.** After the discount metafield is updated, the settings extension writes the same validated configuration to the app-data metafield `volume_discount.storefront_config` (JSON) on the app installation, with `metafieldsSet` and `currentAppInstallation.id`. The product page block reads it in Liquid as `app.metafields.volume_discount.storefront_config`. If this write fails, the save is aborted.

**Why.**

- The Liquid discount objects have no metafields ([discount_application](https://shopify.dev/docs/api/liquid/objects/discount_application)), so the product page needs a copy.
- App-data metafields live on the app installation, are hidden from the Shopify admin and can be changed only by the app; Liquid reads them through `app.metafields`. They need no definition in `shopify.app.toml` and no `$app` prefix ([About metafields: app-data metafields](https://shopify.dev/docs/apps/build/metafields#app-data-metafields), [Liquid `app` object](https://shopify.dev/docs/api/liquid/objects/app)).
- Shopify recommends app-owned or app-data metafields for every value a storefront extension renders ([Store storefront settings where only your app can write them](https://shopify.dev/docs/apps/build/security/storefront/store-settings-in-app-owned-metafields)).

**Limits.** There is one copy per store: it holds the configuration of the last saved volume discount. Deleting or deactivating a discount does not clear it, because the app has no backend that receives discount events.

**Rejected alternative: a shop metafield in a public namespace (for example `custom`).** Other apps with access to the shop, staff and translations can change it, and the storefront would render whatever they write.

## 11. Product page block

**Decision.** The `volume-tiers-block` theme app extension adds the app block "Buy more, save more" for product templates (`target: "content"`, `enabled_on.templates: ["product"]`). It renders the tiers from `app.metafields.volume_discount.storefront_config` as a table and renders nothing when that metafield is missing or none of `product.collections` is in `collectionIds`. A small script marks the row reached by the quantity input of the product form in the same section with `aria-current`; without the script the table stays complete.

**Why.**

- App blocks are added by merchants in the theme editor to sections that accept `@app` blocks, and load their CSS and JavaScript from the extension's `assets` folder through the `stylesheet` and `javascript` schema attributes ([Configure theme app extensions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration)).
- The eligibility check happens in Liquid, so an ineligible product gets no markup at all. `available_if` was not used: it accepts only a boolean app-data metafield and hides the block for the whole store, not per product ([Conditional app blocks](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration#conditional-app-blocks)).
- The script reads the standard `input[name="quantity"]` and listens to `input`, `change` and `click` on the document, so it does not depend on one theme's quantity component. In Horizon the plus and minus buttons change the value without a native `change` event, and the click listener covers them.

**Limits.** `product.collections` lists only collections published to the Online Store sales channel ([Liquid `product` object](https://shopify.dev/docs/api/liquid/objects/product)); the function counts membership regardless of channel. A discount collection that is not published to the Online Store gets the discount at checkout but shows no block. The highlight follows the quantity in the product form, not the total of eligible items already in the cart.
