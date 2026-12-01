import { nodeConfig } from "@centop/config/eslint/node";

export default [
  ...nodeConfig,
  {
    ignores: ["src/generated/**"],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        project: "./tsconfig.eslint.json",
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
];
