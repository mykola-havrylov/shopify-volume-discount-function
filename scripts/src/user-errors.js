/*
 * Throws when an Admin API mutation returned userErrors.
 */
export function assertNoUserErrors(action, userErrors) {
  if (userErrors.length === 0) return;

  const details = userErrors.map(
    ({ field, message, code }) =>
      `${(field ?? []).join(".")}: ${message}${code ? ` (${code})` : ""}`,
  );
  throw new Error(`${action} failed: ${details.join("; ")}`);
}
