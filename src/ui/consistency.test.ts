import { expect, it } from "vitest";

const css = import.meta.glob<string>("../**/*.css", { query: "?raw", import: "default", eager: true });
const tsx = import.meta.glob<string>(["../**/*.tsx", "!../**/*.test.tsx"], { query: "?raw", import: "default", eager: true });

it("takes every corner from the radius tokens", () => {
  const own = Object.entries(css).flatMap(([file, text]) =>
    [...text.matchAll(/(?<![\w-])(?:border(?:-[a-z]+)*-)?radius\s*:\s*([^;}]+)/g)]
      .filter((m) => !(m[1] ?? "").trim().split(/\s+/).every((v) => /^(var\(--radius-[a-z]+\)|0|inherit)$/.test(v)))
      .map((m) => `${file}: ${m[0]}`),
  );
  // Vitest hands out empty styles unless `test.css` is on, and an empty file has no wrong corner.
  // The scale is declared in two files; a `--radius-*` anywhere else is a corner nobody reviewed.
  const scale = Object.entries(css)
    .filter(([file, text]) => !/\/(tokens|index)\.css$/.test(file) && /--radius-[\w-]*\s*:/.test(text))
    .map(([file]) => file);
  expect(scale).toEqual([]);
  expect(Object.values(css).filter((text) => text.includes("border-radius: var(--radius-")).length).toBeGreaterThan(1);
  expect(own).toEqual([]);
});

it("builds buttons and corners only in the shared parts", () => {
  const allowed = ["../components/ui/button.tsx"];
  const own = Object.entries(tsx)
    .filter(([file, text]) => (!allowed.includes(file) && /<button\b|role=\W{0,3}button\b|createElement\(\W?button\b/.test(text)) || /rounded-\[/.test(text))
    .map(([file]) => file);
  expect(Object.keys(tsx).length).toBeGreaterThan(5);
  expect(own).toEqual([]);
});

it("leaves the states of a part and the look of a menu or a field to the shared parts", () => {
  const pages = Object.entries(css).filter(([file]) => file.startsWith("../") && file !== "../index.css");
  const own = pages.flatMap(([file, text]) =>
    [...text.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/[^{}]*(?::hover|:active|:disabled|:focus\b)[^{}]*\{|outline(?:-[a-z]+)?\s*:|cursor\s*:|appearance\s*:/g)].map((m) => `${file}: ${m[0].trim()}`));
  const raw = Object.entries(tsx).filter(([file, text]) => file.startsWith("../") && !file.startsWith("../components/ui/") && /<(?:input|select|textarea)\b|className="(?:[^"]* )?(?:card|pill|control|menu-item)[ "]/.test(text)).map(([file]) => file);
  expect(pages.length).toBeGreaterThan(3);
  expect(own).toEqual([]);
  expect(raw).toEqual([]);
});
