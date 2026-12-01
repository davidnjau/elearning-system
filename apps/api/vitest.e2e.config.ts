import { baseVitestConfig } from "@centop/config/vitest/base";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  baseVitestConfig,
  defineConfig({
    test: {
      include: ["test/**/*.e2e-spec.ts"],
      testTimeout: 20_000,
    },
  }),
);
