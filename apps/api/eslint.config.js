import { nodeConfig } from "@centop/config/eslint/node";

export default [
  ...nodeConfig,
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        project: "./tsconfig.eslint.json",
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      // Nest DI relies on parameter-property constructor injection, which is
      // inherently stylistic noise for typescript-eslint's class rules.
      "@typescript-eslint/parameter-properties": "off",
    },
  },
];
