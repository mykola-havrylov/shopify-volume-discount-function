# Demo catalog

Mistvale Tea is a fictional loose-leaf tea store. Products, prices and descriptions are invented for this case; any resemblance to a real brand is unintended.

The catalog is created only by `npm run catalog:seed` from the files in `data/` and `scripts/src/catalog.js`; nothing is entered by hand in the Shopify admin. `npm run catalog:verify` checks the store against the same files.

| Source                     | Content                                                         |
| -------------------------- | --------------------------------------------------------------- |
| `data/products.csv`        | Products and variants, Shopify product CSV layout               |
| `scripts/src/catalog.js`   | Automated collections and menus                                 |
| `data/images/prompts.json` | One image per variant (`brief.md` is the same data for reading) |

## Products

10 products, 20 variants. Every tea has two variants, `Weight: 50 g` and `Weight: 100 g`, and every variant has its own image. Prices are in the store currency.

| Collection | Product               | Volume deal |  50 g | 100 g |
| ---------- | --------------------- | ----------- | ----: | ----: |
| Green tea  | Sencha Morning        | yes         |  9.00 | 16.00 |
| Green tea  | Jasmine Pearls        | yes         | 12.00 | 22.00 |
| Green tea  | Gunpowder Green       | no          |  7.00 | 12.50 |
| Black tea  | Assam Breakfast       | yes         |  8.00 | 14.00 |
| Black tea  | Earl Grey Blue Flower | yes         |  9.00 | 16.00 |
| Black tea  | Smoked Lapsang        | no          | 10.00 | 18.00 |
| Oolong     | Milk Oolong           | yes         | 13.00 | 24.00 |
| Oolong     | Roasted Tieguanyin    | no          | 14.00 | 26.00 |
| Herbal     | Chamomile Meadow      | yes         |  7.00 | 12.00 |
| Herbal     | Peppermint Leaf       | no          |  6.00 | 10.00 |

Six teas carry the `volume-deal` tag and four do not, so a cart can mix eligible and non-eligible lines. Shipping weight is 60 g for the 50 g pouch and 115 g for the 100 g pouch. Inventory is not tracked, so every variant stays available for sale.

## Collections

Automated, one condition each.

| Handle        | Title       | Condition                 |
| ------------- | ----------- | ------------------------- |
| `volume-deal` | Volume deal | product tag `volume-deal` |
| `green-tea`   | Green tea   | product type `Green tea`  |
| `black-tea`   | Black tea   | product type `Black tea`  |
| `oolong`      | Oolong      | product type `Oolong`     |
| `herbal`      | Herbal      | product type `Herbal`     |

## Menus

| Menu        | Items                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `main-menu` | Volume deal, Green tea, Black tea, Oolong, Herbal (collections), All teas (`/collections/all`) |
| `footer`    | Search (`/search`), All teas (`/collections/all`)                                              |

Both handles exist in a new store; the seed updates them in place.

## Images

One image per variant, generated from `data/images/prompts.json`. Art direction:

- One plain matte paper stand-up pouch with a small heap of the loose tea in front of it, on a seamless warm off-white background (#F2EEE7), soft daylight from the left, soft shadow to the right.
- Pouch colour by tea type: sage green for green tea, charcoal grey for black tea, terracotta for oolong, cream white for herbal.
- The 100 g image is an edit of the 50 g image, so only the pouch size changes.
- No text, labels, logos or brand marks on any image.

| Kind    | Size (px) | Weight           |
| ------- | --------- | ---------------- |
| Product | 1600x2000 | 200 KB to 600 KB |

The seed and its dry run reject files outside the exact size or weight range.
