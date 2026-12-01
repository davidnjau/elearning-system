import { defineConfig } from "orval";

export default defineConfig({
  centop: {
    input: {
      target: "http://localhost:3001/api/docs-json",
    },
    output: {
      mode: "single",
      target: "./src/generated/client.ts",
      client: "fetch",
      baseUrl: "http://localhost:3001",
      clean: true,
    },
  },
});
