// Links: opens every outside address the site has, and says which did not open or does not show the title we give it.
// It needs the internet, so it is no part of the gate: run it by hand. It changes nothing: who reads the answer looks at
// what it lists, and writes the new `checkedOn` in src/content.
//
//   node scripts/links.mjs
//
// One request at a time to each host, and the hosts side by side. A host that refuses a script (403, 429) is not a broken
// link, and one that did not answer may be back later: open those by hand. Exit 0: every address opened with its title.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";
import { missingWords, titlesOf } from "./titles.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const { module: content } = await runnerImport(`${root}src/content/index.ts`, { root, configFile: false, logLevel: "error" });

/** Each address with the titles the site gives it. */
const links = new Map();
const add = (url, title) => links.set(url, new Set([...(links.get(url) ?? []), ...(title ? [title] : [])]));
for (const stage of content.stages) for (const link of [...stage.items, ...stage.lessons.flatMap((l) => l.sources)]) add(link.url, link.title);
// The addresses out of the content, as the ones of the foot of the page, have no title to compare.
for (const file of readdirSync(`${root}src/components`)) {
  if (/\.test\./.test(file) || !file.endsWith(".tsx")) continue;
  for (const [url] of readFileSync(`${root}src/components/${file}`, "utf8").matchAll(/https:\/\/[^\s"'`<>]+/g)) add(url);
}

/** What is wrong with one address, or null. */
async function problem(url, titles) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { "user-agent": "Mozilla/5.0 (link check)", "accept-language": "en,pt;q=0.8" } });
  } catch (e) {
    return `did not answer (${e.cause?.code ?? e.name})`;
  }
  const type = res.headers.get("content-type") ?? "";
  if ([401, 403, 429].includes(res.status)) return `refused the script (${res.status}): open it by hand`;
  if (!res.ok) return `answers ${res.status}`;
  if (!type.includes("html")) return titles.size === 0 ? null : `is ${type || "of no known type"}, with no title to read: open it by hand`;
  const shown = titlesOf(await res.text());
  const wrong = [...titles].filter((title) => missingWords(title, shown).length > 0);
  return wrong.length === 0 ? null : `we call it "${wrong.join('", "')}" and it shows "${shown[0] ?? "no title"}"`;
}

const byHost = Map.groupBy(links.keys(), (url) => new URL(url).host);
const problems = (await Promise.all([...byHost.values()].map(async (urls) => {
  const found = [];
  for (const url of urls) {
    const why = await problem(url, links.get(url)).catch((e) => `could not be read (${e.message})`);
    if (why) found.push(`${url}\n  ${why}`);
  }
  return found;
}))).flat();

for (const p of problems) console.log(p);
console.log(`links: ${links.size - problems.length} of ${links.size} opened with their title${problems.length > 0 ? `, ${problems.length} to look at` : ""}`);
process.exit(problems.length === 0 ? 0 : 1);
