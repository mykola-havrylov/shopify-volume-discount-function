/*
 * Run target cart.lines.discounts.generate.run: product discount operations for cart lines.
 */
import type {
  CartInput,
  CartLinesDiscountsGenerateRunResult,
} from "../generated/api";

export function cartLinesDiscountsGenerateRun(
  _input: CartInput,
): CartLinesDiscountsGenerateRunResult {
  return { operations: [] };
}
