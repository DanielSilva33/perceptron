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
  // No inlining: a small asset would become a `data:` address, which `img-src 'self'` and `font-src 'self'` refuse.
  build: { outDir: "dist", assetsInlineLimit: 0, sourcemap: false, target: "es2023", modulePreload: { polyfill: false } },
  // No `include`: the default finds every *.test.* and *.spec.* file, so a test cannot sit where nothing runs it.
  // allowOnly: Vitest accepts `.only` outside a CI, and the gate runs outside one.
  // requireAssertions: a test that asserts nothing proves nothing.
  test: { css: true, environment: "node", allowOnly: false, expect: { requireAssertions: true } },
});
