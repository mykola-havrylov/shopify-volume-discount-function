/*
 * Tests for the settings form mapping: stored config, tier sorting, validation and field errors.
 */
import { describe, expect, it } from "vitest";
import {
  readStoredConfig,
  sortTiers,
  toConfig,
  toFieldErrors,
  toFormState,
  type FormState,
} from "../src/form";

const collection = {
  id: "gid://shopify/Collection/1001",
  title: "Volume deal",
};

const filled: FormState = {
  collections: [collection],
  tiers: [
    { minQuantity: "4", percentage: "15" },
    { minQuantity: "2", percentage: "10" },
  ],
  freeShipping: true,
  freeShippingFromTier: "2",
};

describe("readStoredConfig", () => {
  const KEY = "function-configuration";
  const stored = (value: string) => [
    { namespace: "app--123456", key: KEY, value },
  ];

  it("returns null for missing, broken or invalid JSON", () => {
    expect(readStoredConfig([], KEY)).toBeNull();
    expect(readStoredConfig(stored("{"), KEY)).toBeNull();
    expect(readStoredConfig(stored('{"tiers":[]}'), KEY)).toBeNull();
  });

  it("finds the config by key whatever the resolved app namespace is", () => {
    const value = JSON.stringify({
      collectionIds: [collection.id],
      tiers: [{ minQuantity: 2, percentage: 10 }],
      freeShippingFromTier: null,
    });
    expect(readStoredConfig(stored(value), KEY)?.tiers).toEqual([
      { minQuantity: 2, percentage: 10 },
    ]);
  });
});

describe("toFormState", () => {
  it("starts a new discount with default tiers and free shipping off", () => {
    const state = toFormState(null, []);
    expect(state.tiers).toHaveLength(3);
    expect(state.freeShipping).toBe(false);
  });

  it("maps a stored config to strings", () => {
    const state = toFormState(
      {
        collectionIds: [collection.id],
        tiers: [{ minQuantity: 2, percentage: 12.5 }],
        freeShippingFromTier: 1,
      },
      [collection],
    );
    expect(state).toEqual({
      collections: [collection],
      tiers: [{ minQuantity: "2", percentage: "12.5" }],
      freeShipping: true,
      freeShippingFromTier: "1",
    });
  });
});

describe("sortTiers", () => {
  it("sorts by quantity and keeps empty rows last", () => {
    const sorted = sortTiers([
      { minQuantity: "", percentage: "5" },
      { minQuantity: "6", percentage: "20" },
      { minQuantity: "2", percentage: "10" },
    ]);
    expect(sorted.map((tier) => tier.minQuantity)).toEqual(["2", "6", ""]);
  });
});

describe("toConfig", () => {
  it("builds a valid config from sorted tiers", () => {
    const result = toConfig({ ...filled, tiers: sortTiers(filled.tiers) });
    expect(result).toEqual({
      ok: true,
      config: {
        collectionIds: [collection.id],
        tiers: [
          { minQuantity: 2, percentage: 10 },
          { minQuantity: 4, percentage: 15 },
        ],
        freeShippingFromTier: 2,
      },
    });
  });

  it("stores null when free shipping is off", () => {
    const result = toConfig({
      ...filled,
      tiers: sortTiers(filled.tiers),
      freeShipping: false,
    });
    expect(result.ok && result.config.freeShippingFromTier).toBeNull();
  });

  it("maps validation errors to form fields", () => {
    const result = toConfig({
      collections: [],
      tiers: [
        { minQuantity: "", percentage: "10" },
        { minQuantity: "4", percentage: "0" },
      ],
      freeShipping: true,
      freeShippingFromTier: "3",
    });
    expect(toFieldErrors(result)).toEqual({
      collectionIds: "collections_missing",
      "tiers.0.minQuantity": "min_quantity_invalid",
      "tiers.1.percentage": "percentage_invalid",
      freeShippingFromTier: "free_shipping_tier_invalid",
    });
  });
});
