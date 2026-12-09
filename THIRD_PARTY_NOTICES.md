# Third-party notices

Direct npm dependencies of this repository and its workspaces, with the versions resolved in `package-lock.json` on 2026-12-08.

| Package                                  | Version   | License    | Workspace                                                           | Purpose                                            |
| ---------------------------------------- | --------- | ---------- | ------------------------------------------------------------------- | -------------------------------------------------- |
| `@shopify/shopify_function`              | 2.0.1     | Apache-2.0 | `extensions/volume-discount`                                        | Function runtime helpers for the Javy build        |
| `@shopify/shopify-function-test-helpers` | 1.1.1     | MIT        | `extensions/volume-discount`                                        | Build and run the Wasm module in tests             |
| `vitest`                                 | 5.1.2     | MIT        | `extensions/volume-discount`, `extensions/volume-discount-settings` | Test runner                                        |
| `@shopify/ui-extensions`                 | 2026.10.0 | MIT        | `extensions/app-home`, `extensions/volume-discount-settings`        | Admin extension API types                          |
| `preact`                                 | 10.29.8   | MIT        | `extensions/app-home`, `extensions/volume-discount-settings`        | UI rendering for the admin extensions              |
| `@preact/signals`                        | 2.11.4    | MIT        | `extensions/volume-discount-settings`                               | Reactive discount fields in the settings extension |
| `eslint`                                 | 10.16.0   | MIT        | root                                                                | Linting                                            |
| `@eslint/js`                             | 10.0.1    | MIT        | root                                                                | ESLint recommended rules                           |
| `typescript-eslint`                      | 8.74.0    | MIT        | root                                                                | TypeScript rules for ESLint                        |
| `typescript`                             | 6.0.3     | Apache-2.0 | root                                                                | Type checking                                      |
| `prettier`                               | 3.10.1    | MIT        | root                                                                | Formatting                                         |
| `@types/node`                            | 22.20.5   | MIT        | root                                                                | Node.js types for tests and scripts                |

Shopify CLI is installed globally and is not a dependency of this repository.
