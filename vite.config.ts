import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The commit the site is built from: Vercel names it, a Docker build is told, any other build does not know. */
export const builtFrom = (env: Record<string, string | undefined>) => env.VERCEL_GIT_COMMIT_SHA || env.COMMIT_SHA || "unknown";

/** /version.json, so anyone can ask a running site which commit it is. */
const version = {
  name: "version",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "version.json", source: `${JSON.stringify({ commit: builtFrom(process.env) })}\n` });
  },
} satisfies Plugin;

const LICENCES = [
  ["Perceptron, the code", "LICENSE"],
  ["Perceptron, the lessons and texts", "LICENSE-CONTENT.md"],
  ["harnaissance, the look of the site", "THIRD_PARTY/harnaissance/LICENSE"],
  ["IBM Plex Mono, the font for code", "node_modules/@fontsource/ibm-plex-mono/LICENSE"],
] as const;

/** /licenses.txt: our licences and those of the work of others that the site serves, whole. */
export const licences = () =>
  LICENCES.map(([what, path]) => `==== ${what} ====\n\n${readFileSync(new URL(path, import.meta.url), "utf8").trim()}\n`).join("\n\n");

const licencesFile = {
  name: "licences",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "licenses.txt", source: licences() });
  },
} satisfies Plugin;

// Static files only: no proxy, no backend. The security headers live in docker/security-headers.conf,
// which nginx includes and the smoke test serves; vercel.json repeats them, and a test compares the two.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), version, licencesFile],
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
