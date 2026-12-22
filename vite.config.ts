import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// Static files only: no proxy, no backend. The security headers live in docker/security-headers.conf,
// which nginx includes and the smoke test serves, so there is one copy of the policy.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { host: "127.0.0.1" },
  // The preload polyfill calls fetch(), which `connect-src 'none'` refuses; every ES2023 browser preloads natively.
  build: { outDir: "dist", sourcemap: false, target: "es2023", modulePreload: { polyfill: false } },
  test: { environment: "node", include: ["src/**/*.test.{ts,tsx}"] },
});
