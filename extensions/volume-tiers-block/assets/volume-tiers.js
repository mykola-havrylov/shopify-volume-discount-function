/*
 * Volume tiers block script: highlights the tier reached by the quantity in the
 * product form of the same section. The tier table works without it.
 */
(() => {
  const findQuantityInput = (block) =>
    block
      .closest(".shopify-section")
      ?.querySelector('input[name="quantity"]') ?? null;

  const highlight = (block) => {
    const input = findQuantityInput(block);
    const quantity = input ? Number.parseInt(input.value, 10) : Number.NaN;
    let reached = null;
    for (const row of block.querySelectorAll("[data-min-quantity]")) {
      row.removeAttribute("aria-current");
      if (quantity >= Number(row.dataset.minQuantity)) reached = row;
    }
    reached?.setAttribute("aria-current", "true");
  };

  const highlightAll = () =>
    document.querySelectorAll("[data-volume-tiers]").forEach(highlight);

  for (const type of ["input", "change", "click", "shopify:section:load"]) {
    document.addEventListener(type, highlightAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", highlightAll);
  } else {
    highlightAll();
  }
})();
