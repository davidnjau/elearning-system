import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tanstackStart(), viteReact(), tailwindcss()],
  server: { port: 3000 },
  // 159.198.66.56 is a temporary stopgap so the VPS is previewable by IP
  // before centop.centafrique.com's DNS cutover — remove once DNS is live.
  preview: { allowedHosts: ["centop.centafrique.com", "159.198.66.56"] },
});
