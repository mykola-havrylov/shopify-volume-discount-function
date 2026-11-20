/*
 * Volume tier logic shared by both run targets: reads the configuration and finds the reached tier.
 */
import {
  validateConfig,
  type Tier,
  type VolumeDiscountConfig,
} from "../../../shared/config";

export interface VolumeLine {
  quantity: number;
  merchandise:
    | { __typename: "CustomProduct" }
    | { __typename: "ProductVariant"; inAnyCollection: boolean };
}

export interface ReachedTier {
  number: number;
  percentage: number;
}

export function readConfig(
  metafield: { jsonValue: unknown } | null | undefined,
): VolumeDiscountConfig | null {
  const result = validateConfig(metafield?.jsonValue);
  return result.ok ? result.config : null;
}

export const isEligible = (line: VolumeLine): boolean =>
  line.merchandise.__typename === "ProductVariant" &&
  line.merchandise.inAnyCollection;

export function tierFor(tiers: Tier[], quantity: number): ReachedTier | null {
  for (let index = tiers.length - 1; index >= 0; index -= 1) {
    if (quantity >= tiers[index].minQuantity) {
      return { number: index + 1, percentage: tiers[index].percentage };
    }
  }
  return null;
}

export function eligibleQuantity(lines: VolumeLine[]): number {
  let quantity = 0;
  for (const line of lines) {
    if (isEligible(line)) quantity += line.quantity;
  }
  return quantity;
}
