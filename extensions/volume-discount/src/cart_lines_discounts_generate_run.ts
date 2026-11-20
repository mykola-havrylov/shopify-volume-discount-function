/*
 * Run target cart.lines.discounts.generate.run: the reached tier's percentage off every eligible cart line.
 */
import {
  DiscountClass,
  ProductDiscountSelectionStrategy,
  type CartInput,
  type CartLinesDiscountsGenerateRunResult,
} from "../generated/api";
import { isEligible, readConfig, tierFor } from "./volume";

const NO_DISCOUNT: CartLinesDiscountsGenerateRunResult = { operations: [] };

export function cartLinesDiscountsGenerateRun(
  input: CartInput,
): CartLinesDiscountsGenerateRunResult {
  if (!input.discount.discountClasses.includes(DiscountClass.Product)) {
    return NO_DISCOUNT;
  }

  const config = readConfig(input.discount.metafield);
  if (!config) return NO_DISCOUNT;

  const targets: { cartLine: { id: string } }[] = [];
  let quantity = 0;
  for (const line of input.cart.lines) {
    if (isEligible(line)) {
      quantity += line.quantity;
      targets.push({ cartLine: { id: line.id } });
    }
  }

  const tier = tierFor(config.tiers, quantity);
  if (!tier) return NO_DISCOUNT;

  return {
    operations: [
      {
        productDiscountsAdd: {
          candidates: [
            {
              message: `Volume tier ${tier.number}: ${tier.percentage}% off`,
              targets,
              value: { percentage: { value: String(tier.percentage) } },
            },
          ],
          selectionStrategy: ProductDiscountSelectionStrategy.First,
        },
      },
    ],
  };
}
