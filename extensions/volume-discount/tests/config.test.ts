/*
 * Unit tests for the shared configuration validator.
 */
import { describe, expect, test } from "vitest";
import { LIMITS, validateConfig } from "../../../shared/config";

const COLLECTION = "gid://shopify/Collection/1001";

const valid = () => ({
  collectionIds: [COLLECTION],
  tiers: [
    { minQuantity: 2, percentage: 10 },
    { minQuantity: 4, percentage: 15 },
    { minQuantity: 6, percentage: 20 },
  ],
  freeShippingFromTier: 3,
});

const codes = (value: unknown) => {
  const result = validateConfig(value);
  return result.ok
    ? []
    : result.errors.map(({ path, code }) => `${path}:${code}`);
};

describe("validateConfig", () => {
  test("accepts a valid configuration and returns it normalised", () => {
    expect(validateConfig(valid())).toEqual({ ok: true, config: valid() });
  });

  test("treats a missing freeShippingFromTier as no free shipping", () => {
    const config: Record<string, unknown> = valid();
    delete config.freeShippingFromTier;
    const result = validateConfig(config);
    expect(result.ok && result.config.freeShippingFromTier).toBeNull();
  });

  test("ignores unknown keys", () => {
    const result = validateConfig({ ...valid(), combinesWith: { x: true } });
    expect(result).toEqual({ ok: true, config: valid() });
  });

  test.each([null, undefined, "text", 42, [], [valid()]])(
    "rejects %j as not an object",
    (value) => {
      expect(codes(value)).toEqual([":not_an_object"]);
    },
  );

  test("rejects missing or empty collections", () => {
    expect(codes({ ...valid(), collectionIds: [] })).toEqual([
      "collectionIds:collections_missing",
    ]);
    expect(codes({ ...valid(), collectionIds: undefined })).toEqual([
      "collectionIds:collections_missing",
    ]);
  });

  test("rejects malformed and duplicate collection IDs", () => {
    expect(
      codes({
        ...valid(),
        collectionIds: [COLLECTION, "gid://shopify/Product/1", 7, COLLECTION],
      }),
    ).toEqual([
      "collectionIds.1:collection_invalid",
      "collectionIds.2:collection_invalid",
      "collectionIds.3:collection_duplicate",
    ]);
  });

  test("rejects more collections than an input variable list allows", () => {
    const collectionIds = Array.from(
      { length: LIMITS.maxCollections + 1 },
      (_, index) => `gid://shopify/Collection/${index + 1}`,
    );
    expect(codes({ ...valid(), collectionIds })).toEqual([
      "collectionIds:collections_too_many",
    ]);
  });

  test("rejects missing, empty and too many tiers", () => {
    expect(
      codes({ ...valid(), tiers: [], freeShippingFromTier: null }),
    ).toEqual(["tiers:tiers_missing"]);
    const tiers = Array.from({ length: LIMITS.maxTiers + 1 }, (_, index) => ({
      minQuantity: index + 2,
      percentage: index + 1,
    }));
    expect(codes({ ...valid(), tiers })).toEqual(["tiers:tiers_too_many"]);
  });

  test("rejects a tier that is not an object", () => {
    expect(
      codes({ ...valid(), tiers: ["2:10"], freeShippingFromTier: null }),
    ).toEqual(["tiers.0:tier_invalid"]);
  });

  test.each([1, 2.5, "2", LIMITS.maxQuantity + 1, Number.NaN])(
    "rejects minQuantity %j",
    (minQuantity) => {
      expect(
        codes({
          ...valid(),
          tiers: [{ minQuantity, percentage: 10 }],
          freeShippingFromTier: null,
        }),
      ).toEqual(["tiers.0.minQuantity:min_quantity_invalid"]);
    },
  );

  test.each([0, -5, 100.01, "10", Number.POSITIVE_INFINITY])(
    "rejects percentage %j",
    (percentage) => {
      expect(
        codes({
          ...valid(),
          tiers: [{ minQuantity: 2, percentage }],
          freeShippingFromTier: null,
        }),
      ).toEqual(["tiers.0.percentage:percentage_invalid"]);
    },
  );

  test("accepts the boundary values", () => {
    const result = validateConfig({
      collectionIds: [COLLECTION],
      tiers: [
        { minQuantity: LIMITS.minQuantity, percentage: 0.5 },
        { minQuantity: LIMITS.maxQuantity, percentage: LIMITS.maxPercentage },
      ],
      freeShippingFromTier: 1,
    });
    expect(result.ok).toBe(true);
  });

  test("requires tiers to grow in both quantity and percentage", () => {
    expect(
      codes({
        ...valid(),
        tiers: [
          { minQuantity: 4, percentage: 15 },
          { minQuantity: 4, percentage: 10 },
        ],
        freeShippingFromTier: null,
      }),
    ).toEqual([
      "tiers.1.minQuantity:min_quantity_not_ascending",
      "tiers.1.percentage:percentage_not_ascending",
    ]);
  });

  test.each([0, 4, 1.5, "1"])(
    "rejects freeShippingFromTier %j for three tiers",
    (freeShippingFromTier) => {
      expect(codes({ ...valid(), freeShippingFromTier })).toEqual([
        "freeShippingFromTier:free_shipping_tier_invalid",
      ]);
    },
  );
});
