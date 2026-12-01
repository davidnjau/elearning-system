import { reactConfig } from "@centop/config/eslint/react";

export default [
  ...reactConfig,
  { ignores: ["src/routeTree.gen.ts", ".output/**", ".tanstack/**"] },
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
