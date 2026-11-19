/*
 * Vitest config for the function: reruns tests when sources or fixtures change.
 */
export default {
  test: {
    forceRerunTriggers: ["**/tests/fixtures/**", "**/src/**"],
  },
};
