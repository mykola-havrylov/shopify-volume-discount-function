/*
 * Run target cart.delivery-options.discounts.generate.run: free shipping once the configured tier is reached.
 */
import {
  DeliveryDiscountSelectionStrategy,
  DiscountClass,
  type CartDeliveryOptionsDiscountsGenerateRunResult,
  type DeliveryInput,
} from "../generated/api";
import { eligibleQuantity, readConfig, tierFor } from "./volume";

const NO_DISCOUNT: CartDeliveryOptionsDiscountsGenerateRunResult = {
  operations: [],
};

export function cartDeliveryOptionsDiscountsGenerateRun(
  input: DeliveryInput,
): CartDeliveryOptionsDiscountsGenerateRunResult {
  if (!input.discount.discountClasses.includes(DiscountClass.Shipping)) {
    return NO_DISCOUNT;
  }

  const config = readConfig(input.discount.metafield);
  if (!config || config.freeShippingFromTier === null) return NO_DISCOUNT;

  const tier = tierFor(config.tiers, eligibleQuantity(input.cart.lines));
  if (!tier || tier.number < config.freeShippingFromTier) return NO_DISCOUNT;

  const targets = input.cart.deliveryGroups.map(({ id }) => ({
    deliveryGroup: { id },
  }));
  if (targets.length === 0) return NO_DISCOUNT;

  return {
    operations: [
      {
        deliveryDiscountsAdd: {
          candidates: [
            {
              message: `Volume tier ${tier.number}: free shipping`,
              targets,
              value: { percentage: { value: "100" } },
            },
          ],
          selectionStrategy: DeliveryDiscountSelectionStrategy.All,
        },
      },
    ],
  };
}
