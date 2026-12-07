/*
 * Form state of the discount settings extension and its mapping to and from the
 * shared volume discount configuration.
 */
import {
  LIMITS,
  validateConfig,
  type ConfigErrorCode,
  type ConfigResult,
  type VolumeDiscountConfig,
} from "../../../shared/config";

export interface CollectionItem {
  id: string;
  title: string;
}

export interface TierDraft {
  minQuantity: string;
  percentage: string;
}

export interface FormState {
  collections: CollectionItem[];
  tiers: TierDraft[];
  freeShipping: boolean;
  freeShippingFromTier: string;
}

export type FieldErrors = Record<string, ConfigErrorCode>;

const DEFAULT_TIERS: TierDraft[] = [
  { minQuantity: "2", percentage: "10" },
  { minQuantity: "4", percentage: "15" },
  { minQuantity: "6", percentage: "20" },
];

export function readStoredConfig(
  metafields: { key: string; value: string }[],
  key: string,
): VolumeDiscountConfig | null {
  const value = metafields.find((metafield) => metafield.key === key)?.value;
  if (!value) return null;
  try {
    const result = validateConfig(JSON.parse(value));
    return result.ok ? result.config : null;
  } catch {
    return null;
  }
}

export function toFormState(
  config: VolumeDiscountConfig | null,
  collections: CollectionItem[],
): FormState {
  if (!config) {
    return {
      collections,
      tiers: DEFAULT_TIERS,
      freeShipping: false,
      freeShippingFromTier: String(DEFAULT_TIERS.length),
    };
  }
  return {
    collections,
    tiers: config.tiers.map((tier) => ({
      minQuantity: String(tier.minQuantity),
      percentage: String(tier.percentage),
    })),
    freeShipping: config.freeShippingFromTier !== null,
    freeShippingFromTier: String(
      config.freeShippingFromTier ?? config.tiers.length,
    ),
  };
}

const toNumber = (value: string): number =>
  value.trim() === "" ? Number.NaN : Number(value);

const sortKey = (tier: TierDraft): number => {
  const quantity = toNumber(tier.minQuantity);
  return Number.isNaN(quantity) ? Number.POSITIVE_INFINITY : quantity;
};

export function sortTiers(tiers: TierDraft[]): TierDraft[] {
  return [...tiers].sort((a, b) => sortKey(a) - sortKey(b));
}

export const canAddTier = (tiers: TierDraft[]): boolean =>
  tiers.length < LIMITS.maxTiers;

export function toConfig(state: FormState): ConfigResult {
  return validateConfig({
    collectionIds: state.collections.map((collection) => collection.id),
    tiers: state.tiers.map((tier) => ({
      minQuantity: toNumber(tier.minQuantity),
      percentage: toNumber(tier.percentage),
    })),
    freeShippingFromTier: state.freeShipping
      ? toNumber(state.freeShippingFromTier)
      : null,
  });
}

export function toFieldErrors(result: ConfigResult): FieldErrors {
  if (result.ok) return {};
  const errors: FieldErrors = {};
  for (const error of result.errors) {
    const field = error.path.startsWith("collectionIds")
      ? "collectionIds"
      : error.path;
    errors[field] ??= error.code;
  }
  return errors;
}
