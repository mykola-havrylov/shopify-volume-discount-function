# Decisions

Sources checked on 2026-11-19.

## 1. TypeScript instead of Rust for the function

**Decision.** The Discount Function is written in TypeScript from the official `typescript` flavor of the Discount Function template.

**Why.**

- Shopify supports JavaScript and TypeScript for Functions. Shopify CLI bundles the code with esbuild and compiles it to WebAssembly with Javy. Input types are generated from the input query ([JavaScript for Functions](https://shopify.dev/docs/apps/build/functions/programming-languages/javascript-for-functions)).
- The same page says JavaScript functions reach instruction limits sooner than Rust and that "Shopify strongly recommends Rust". The Javy-built module has no JavaScript engine of its own. It is linked to the engine at runtime, and the engine interprets the code, so the same logic runs more instructions than in Rust ([Optimize instruction counts](https://shopify.dev/docs/apps/build/functions/optimize-instruction-counts)).
- A tiered volume discount needs a single pass over cart lines: sum the quantity of eligible lines, pick a tier, return one product discount and, when the tier includes it, one shipping discount. The work grows linearly with the number of lines.
- The limit for carts of up to 200 lines is 11 million instructions ([Function APIs](https://shopify.dev/docs/api/functions/2026-10)). The choice holds only while the count measured with `shopify app function run --json` on a 200-line cart stays inside the budget that CI enforces.
- Measured on the current build (Shopify CLI 4.9.4, 2026-11-19, empty-cart fixtures): 100,471 instructions for `cart.lines.discounts.generate.run` and 100,882 for `cart.delivery-options.discounts.generate.run`.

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
