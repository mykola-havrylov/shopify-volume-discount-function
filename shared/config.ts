/*
 * Volume discount configuration stored in the discount metafield $app:function-configuration.
 * Shared by the discount function and the admin settings extension.
 */
export interface Tier {
  minQuantity: number;
  percentage: number;
}

export interface VolumeDiscountConfig {
  collectionIds: string[];
  tiers: Tier[];
  freeShippingFromTier: number | null;
}

export type ConfigErrorCode =
  | "not_an_object"
  | "collections_missing"
  | "collections_too_many"
  | "collection_invalid"
  | "collection_duplicate"
  | "tiers_missing"
  | "tiers_too_many"
  | "tier_invalid"
  | "min_quantity_invalid"
  | "min_quantity_not_ascending"
  | "percentage_invalid"
  | "percentage_not_ascending"
  | "free_shipping_tier_invalid";

export interface ConfigError {
  path: string;
  code: ConfigErrorCode;
}

export type ConfigResult =
  | { ok: true; config: VolumeDiscountConfig }
  | { ok: false; errors: ConfigError[] };

export const LIMITS = {
  maxCollections: 100,
  maxTiers: 5,
  minQuantity: 2,
  maxQuantity: 1000,
  maxPercentage: 100,
} as const;

const COLLECTION_GID = /^gid:\/\/shopify\/Collection\/\d+$/;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function validateCollections(value: unknown, errors: ConfigError[]): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push({ path: "collectionIds", code: "collections_missing" });
    return [];
  }
  if (value.length > LIMITS.maxCollections) {
    errors.push({ path: "collectionIds", code: "collections_too_many" });
  }

  const seen = new Set<string>();
  value.forEach((id, index) => {
    const path = `collectionIds.${index}`;
    if (typeof id !== "string" || !COLLECTION_GID.test(id)) {
      errors.push({ path, code: "collection_invalid" });
    } else if (seen.has(id)) {
      errors.push({ path, code: "collection_duplicate" });
    } else {
      seen.add(id);
    }
  });
  return [...seen];
}

function validateTiers(value: unknown, errors: ConfigError[]): Tier[] {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push({ path: "tiers", code: "tiers_missing" });
    return [];
  }
  if (value.length > LIMITS.maxTiers) {
    errors.push({ path: "tiers", code: "tiers_too_many" });
  }

  const tiers: Tier[] = [];
  value.forEach((tier, index) => {
    const path = `tiers.${index}`;
    if (!isObject(tier)) {
      errors.push({ path, code: "tier_invalid" });
      return;
    }

    const { minQuantity, percentage } = tier;
    const previous = tiers[tiers.length - 1];

    if (
      typeof minQuantity !== "number" ||
      !Number.isInteger(minQuantity) ||
      minQuantity < LIMITS.minQuantity ||
      minQuantity > LIMITS.maxQuantity
    ) {
      errors.push({
        path: `${path}.minQuantity`,
        code: "min_quantity_invalid",
      });
    } else if (previous && minQuantity <= previous.minQuantity) {
      errors.push({
        path: `${path}.minQuantity`,
        code: "min_quantity_not_ascending",
      });
    }

    if (
      typeof percentage !== "number" ||
      !Number.isFinite(percentage) ||
      percentage <= 0 ||
      percentage > LIMITS.maxPercentage
    ) {
      errors.push({ path: `${path}.percentage`, code: "percentage_invalid" });
    } else if (previous && percentage <= previous.percentage) {
      errors.push({
        path: `${path}.percentage`,
        code: "percentage_not_ascending",
      });
    }

    tiers.push({
      minQuantity: minQuantity as number,
      percentage: percentage as number,
    });
  });
  return tiers;
}

function validateFreeShipping(
  value: unknown,
  tierCount: number,
  errors: ConfigError[],
): number | null {
  if (value === undefined || value === null) return null;
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > tierCount
  ) {
    errors.push({
      path: "freeShippingFromTier",
      code: "free_shipping_tier_invalid",
    });
    return null;
  }
  return value;
}

export function validateConfig(value: unknown): ConfigResult {
  if (!isObject(value)) {
    return { ok: false, errors: [{ path: "", code: "not_an_object" }] };
  }

  const errors: ConfigError[] = [];
  const collectionIds = validateCollections(value.collectionIds, errors);
  const tiers = validateTiers(value.tiers, errors);
  const freeShippingFromTier = validateFreeShipping(
    value.freeShippingFromTier,
    tiers.length,
    errors,
  );

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, config: { collectionIds, tiers, freeShippingFromTier } };
}
