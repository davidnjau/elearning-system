import { fileURLToPath } from "node:url";

/** @type {import("prettier").Config} */
export default {
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  printWidth: 100,
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindStylesheet: fileURLToPath(
    new URL("../../../apps/web/src/styles/app.css", import.meta.url),
  ),
};
