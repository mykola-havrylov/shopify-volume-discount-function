/*
 * Run target cart.delivery-options.discounts.generate.run: shipping discount operations for delivery groups.
 */
import type {
  CartDeliveryOptionsDiscountsGenerateRunResult,
  DeliveryInput,
} from "../generated/api";

export function cartDeliveryOptionsDiscountsGenerateRun(
  _input: DeliveryInput,
): CartDeliveryOptionsDiscountsGenerateRunResult {
  return { operations: [] };
}
