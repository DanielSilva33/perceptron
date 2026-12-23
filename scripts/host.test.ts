import { expect, test } from "vitest";
import { blockedBy, isHere } from "./host.ts";

test("only an address of this machine gets the full walk", () => {
  for (const here of ["http://127.0.0.1:7740/", "http://127.1/", "http://localhost:4310/", "http://site.localhost/", "http://[::1]:80/", "http://0.0.0.0:80/"]) expect(isHere(here), here).toBe(true);
  for (const away of ["https://perceptron-teal.vercel.app/", "https://127.0.0.1.example.com/", "https://localhost.example.com/", "https://notlocalhost/", "http://192.0.2.1/"]) expect(isHere(away), away).toBe(false);
});

test("a checkpoint is a 403 or a 429 with one of its headers, and nothing else is", () => {
  const says = (status: number, headers: Record<string, string>) => blockedBy(status, (name) => headers[name]);
  expect(says(403, { "x-vercel-mitigated": "challenge" })).toBe("403 with x-vercel-mitigated: challenge");
  expect(says(429, { "x-vercel-mitigated": "deny" })).toBe("429 with x-vercel-mitigated: deny");
  expect(says(429, { "retry-after": "60" })).toBe("429 with retry-after: 60");
  expect(says(403, { "retry-after": "60" })).toBe("403 with retry-after: 60");
  expect(says(403, {})).toBeNull();
  expect(says(429, {})).toBeNull();
  expect(says(503, { "retry-after": "60" })).toBeNull();
  expect(says(200, { "x-vercel-mitigated": "challenge" })).toBeNull();
});
