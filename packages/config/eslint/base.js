import js from "@eslint/js";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import importX from "eslint-plugin-import-x";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

/**
 * Shared flat-config base. Consumers spread this array and append
 * `languageOptions.parserOptions.project` pointing at their own tsconfig
 * so typescript-eslint's type-aware rules can resolve.
 */
export const baseConfig = tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  eslintConfigPrettier,
  {
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver()],
    },
    rules: {
      "import-x/order": [
        "warn",
        {
          groups: ["builtin", "external", "internal", "parent", "sibling", "index"],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      "@typescript-eslint/no-non-null-assertion": "error",
      // False-positives on plain option-interface literals (e.g. NestJS
      // `*Options` interfaces) that merely share a name with a class.
      "@typescript-eslint/no-unsafe-class-instance-assignment": "off",
    },
  },
  {
    // Plain JS config files (eslint.config.js, etc.) aren't part of any
    // tsconfig's `include`, so type-aware parsing can't resolve them.
    files: ["**/*.js", "**/*.cjs", "**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    ignores: [
      "dist/**",
      ".output/**",
      ".turbo/**",
      "node_modules/**",
      "src/generated/**",
      "coverage/**",
    ],
  },
);
