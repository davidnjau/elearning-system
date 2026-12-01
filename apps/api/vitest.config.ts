import { baseVitestConfig } from "@centop/config/vitest/base";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  baseVitestConfig,
  defineConfig({
    test: {
      include: ["src/**/*.spec.ts"],
    },
  }),
);
