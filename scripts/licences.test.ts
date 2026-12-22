// Who made what, and on which terms: the project's two licences, and the work of others in it.
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { licences } from "../vite.config.ts";

const at = (path: string) => new URL(`../${path}`, import.meta.url);
const read = (path: string) => readFileSync(at(path), "utf8");

it("lists only files that exist as the ones that came from harnaissance", () => {
  const files = [...read("THIRD_PARTY/harnaissance/FILES.md").matchAll(/^- `([^`]+)`$/gm)].map((m) => m[1] ?? "");
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter((f) => !existsSync(at(f)))).toEqual([]);
});

it("says MIT in package.json, as LICENSE does", () => {
  expect(JSON.parse(read("package.json")).license).toBe("MIT");
  expect(read("LICENSE")).toMatch(/^MIT License\n\nCopyright \(c\) 2026 Daniel Silva\n/);
});

it("puts our two licences and the two of others, whole, in /licenses.txt", () => {
  const all = licences();
  for (const path of ["LICENSE", "LICENSE-CONTENT.md", "THIRD_PARTY/harnaissance/LICENSE", "node_modules/@fontsource/ibm-plex-mono/LICENSE"]) {
    expect(all).toContain(read(path).trim());
  }
});
