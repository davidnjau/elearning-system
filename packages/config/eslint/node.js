import globals from "globals";

import { baseConfig } from "./base.js";

export const nodeConfig = [
  ...baseConfig,
  {
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      // NestJS modules and controllers are routinely decorator-only classes
      // with no members — that's the framework's idiom, not a code smell.
      "@typescript-eslint/no-extraneous-class": "off",
    },
  },
];
