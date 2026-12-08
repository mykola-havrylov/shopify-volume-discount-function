/*
 * ESLint flat config for the function, the App Home extension and repository scripts.
 */
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "**/node_modules/",
      ".shopify/",
      "**/dist/",
      "**/generated/",
      "extensions/*/shopify.d.ts",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["scripts/**/*.js"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        fetch: "readonly",
        URLSearchParams: "readonly",
        setTimeout: "readonly",
      },
    },
  },
  {
    files: ["extensions/volume-tiers-block/assets/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: { document: "readonly" },
    },
  },
  {
    files: ["extensions/app-home/**/*.jsx"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { shopify: "readonly", document: "readonly" },
    },
  },
);
