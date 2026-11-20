/*
 * Demo catalog definition: products from data/products.csv, the image plan from data/images/prompts.json,
 * and the automated collections and menus.
 */
import { readFile } from "node:fs/promises";

export const PRODUCTS_CSV = "data/products.csv";
export const PROMPTS_JSON = "data/images/prompts.json";
export const IMAGES_DIR = "data/images";

export const COLLECTIONS = [
  {
    handle: "volume-deal",
    title: "Volume deal",
    column: "TAG",
    condition: "volume-deal",
    description: "Teas that count towards the volume discount tiers.",
  },
  {
    handle: "green-tea",
    title: "Green tea",
    column: "TYPE",
    condition: "Green tea",
    description: "Steamed, pan-fired and scented green teas.",
  },
  {
    handle: "black-tea",
    title: "Black tea",
    column: "TYPE",
    condition: "Black tea",
    description: "Breakfast, scented and smoked black teas.",
  },
  {
    handle: "oolong",
    title: "Oolong",
    column: "TYPE",
    condition: "Oolong",
    description: "Lightly oxidised and roasted oolongs.",
  },
  {
    handle: "herbal",
    title: "Herbal",
    column: "TYPE",
    condition: "Herbal",
    description: "Caffeine-free flower and leaf infusions.",
  },
];

export const MENUS = [
  {
    handle: "main-menu",
    title: "Main menu",
    items: [
      { title: "Volume deal", collection: "volume-deal" },
      { title: "Green tea", collection: "green-tea" },
      { title: "Black tea", collection: "black-tea" },
      { title: "Oolong", collection: "oolong" },
      { title: "Herbal", collection: "herbal" },
      { title: "All teas", type: "CATALOG", url: "/collections/all" },
    ],
  },
  {
    handle: "footer",
    title: "Footer menu",
    items: [
      { title: "Search", type: "SEARCH", url: "/search" },
      { title: "All teas", type: "CATALOG", url: "/collections/all" },
    ],
  },
];

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...records] = rows;
  return records
    .filter((record) => record.some((value) => value !== ""))
    .map((record) => {
      if (record.length !== header.length) {
        throw new Error(
          `CSV row has ${record.length} fields, the header has ${header.length}.`,
        );
      }
      return Object.fromEntries(
        header.map((name, index) => [name, record[index]]),
      );
    });
}

const bool = (value) => value.trim().toUpperCase() === "TRUE";

export function productsFromRows(rows) {
  const products = [];
  let current = null;

  for (const row of rows) {
    const handle = row["URL handle"];
    if (!handle) throw new Error("A CSV row has no URL handle.");

    if (row["Title"]) {
      current = {
        handle,
        title: row["Title"],
        descriptionHtml: row["Description"],
        vendor: row["Vendor"],
        productType: row["Type"],
        tags: row["Tags"]
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        status: row["Status"].toUpperCase(),
        published: bool(row["Published on online store"]),
        seo: { title: row["SEO title"], description: row["SEO description"] },
        optionName: row["Option1 name"],
        variants: [],
      };
      products.push(current);
    } else if (current?.handle !== handle) {
      throw new Error(
        `Variant row for "${handle}" does not follow its product row.`,
      );
    }

    current.variants.push({
      optionValue: row["Option1 value"],
      sku: row["SKU"],
      price: row["Price"],
      taxable: bool(row["Charge tax"]),
      tracked: row["Inventory tracker"].trim() !== "",
      requiresShipping: bool(row["Requires shipping"]),
      grams: Number(row["Weight value (grams)"]),
    });
  }
  return products;
}

export async function loadProducts(path = PRODUCTS_CSV) {
  return productsFromRows(parseCsv(await readFile(path, "utf8")));
}

export async function loadImagePlan(path = PROMPTS_JSON) {
  const { images } = JSON.parse(await readFile(path, "utf8"));
  return images;
}

export function expectedMembers(collection, products) {
  return products
    .filter((product) =>
      collection.column === "TYPE"
        ? product.productType === collection.condition
        : product.tags.includes(collection.condition),
    )
    .map(({ handle }) => handle);
}
