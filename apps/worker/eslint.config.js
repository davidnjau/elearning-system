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
      "@typescript-eslint/parameter-properties": "off",
    },
  },
];
