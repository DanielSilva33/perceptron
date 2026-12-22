// What makes the public site as safe as the local one, and the public repository safe to read.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { builtFrom } from "../vite.config.ts";
import { securityHeaders } from "./security-headers.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

it("sends on Vercel the headers that nginx sends, on every address", () => {
  const nginx = Object.entries(securityHeaders()).map(([key, value]) => ({ key, value }));
  expect(nginx.length).toBeGreaterThanOrEqual(6);
  // The whole list: a second rule could replace a header on some address.
  expect(JSON.parse(read("vercel.json")).headers).toEqual([{ source: "/(.*)", headers: nginx }]);
});

it("builds with the same Node on Vercel and in Docker", () => {
  // Vercel reads `engines`. A range with no end would move to a new major by itself.
  const docker = /^FROM node:(\d+)/m.exec(read("Dockerfile"))?.[1];
  expect(docker).toBeDefined();
  expect(JSON.parse(read("package.json")).engines.node).toBe(`${docker}.x`);
});

it("names the commit from Vercel, then from the build argument, else unknown", () => {
  expect(builtFrom({ VERCEL_GIT_COMMIT_SHA: "aaa", COMMIT_SHA: "bbb" })).toBe("aaa");
  expect(builtFrom({ VERCEL_GIT_COMMIT_SHA: "", COMMIT_SHA: "bbb" })).toBe("bbb");
  expect(builtFrom({ COMMIT_SHA: "" })).toBe("unknown");
  expect(builtFrom({})).toBe("unknown");
});

const LEAKS = [
  /\/(?:Users|home)\/[\w.-]+/,
  /[A-Z]:\\Users\\/i,
  // The example domains are reserved: an address there is nobody's.
  /[\w.+-]+@(?!example\.(?:com|net|org)(?![\w-]|\.\w))[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/i,
  /-{5}BEGIN (?:[A-Z]+ )*PRIVATE KEY-{5}/,
  /\b(?:sk-[\w-]{16,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|AKIA[A-Z0-9]{16}|npm_\w{30,}|xox[abprs]-[\w-]{10,})/,
];
const leaks = (line: string) => LEAKS.some((p) => p.test(line));

it("tells a leak from an example", () => {
  // Put together here, so that this file holds none of them.
  const at = (host: string) => ["someone", host].join("@");
  for (const leak of [["", "Users", "someone"].join("/"), at("mail.test"), at("example.org.br"), at("example.org-a.com"), at("my.example.org"), ["ghp", "a".repeat(36)].join("_")]) {
    expect([leak, leaks(leak)]).toEqual([leak, true]);
  }
  for (const fine of [at("example.org"), `https://${at("example.com")}/`, `${at("example.net")}.`]) expect([fine, leaks(fine)]).toEqual([fine, false]);
});

it("has no home folder, e-mail address or key in any file of the repository", () => {
  const root = new URL("..", import.meta.url);
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" })
    .split("\0")
    .filter((f) => f && existsSync(new URL(f, root)));
  const found = files.flatMap((f) => read(f).split("\n").flatMap((line, i) => (leaks(line) ? [`${f}:${i + 1}`] : [])));
  expect(files.length).toBeGreaterThan(50);
  expect(found).toEqual([]);
});
