// Parts: every shared part of src/ui side by side in a real Chrome, at rest, under the mouse, with the focus, on and
// disabled. They must have one size, one corner, one spacing and one look per state. Then the library, with sample
// content, in the same browser: the site may have no curated item yet, and the filters must work before it does.
//
//   ULTRON_PLAYWRIGHT=<path to playwright> node scripts/parts.mjs
//   SHOT_DIR=<dir>     also saves the screenshots: parts.png, and the library at both widths
//   PORT, PERCEPTRON_CHROME  as in smoke.mjs; a port that is taken gives the next one
//
// It builds parts.html in a temporary folder. The site's own build does not have it.
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, preview } from "vite";
import { launch } from "./chromium.mjs";
import { CARDS, CONTROLS, oddOnes, PILLS } from "./look.mjs";

const SHOTS = process.env.SHOT_DIR;
let failures = 0;
const check = (ok, msg) => {
  if (ok) return;
  failures++;
  console.error(`parts: FAIL ${msg}`);
};

/** Turns on the browser's own :hover or :focus-visible on every part at once, which a mouse and a keyboard cannot. */
async function force(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
  const on = async (selector, forcedPseudoClasses) => {
    const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector });
    check(nodeIds.length > 0, `nothing to force at ${selector}`);
    for (const nodeId of nodeIds) await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses });
  };
  await on(`[data-state="hover"] :is(${CONTROLS}, .card-link)`, ["hover"]);
  await on('[data-state="focus"] :is(button, a, input, select, textarea, .card)', ["focus", "focus-visible"]);
}

/** What each part looks like in one state, by the part's name. */
const looks = (page, state, props) => page.evaluate(([s, parts, names]) => Object.fromEntries(
  [...document.querySelectorAll(`[data-state="${s}"]`)].flatMap((cell) => {
    const e = cell.querySelector(parts);
    const style = e && globalThis.getComputedStyle(e);
    return e ? [[cell.dataset.part, names.map((p) => style.getPropertyValue(p)).join(" ")]] : [];
  }),
), [state, `${CONTROLS}, ${CARDS}`, props]);

async function sideBySide(page, base) {
  await page.goto(base);
  await page.locator(".parts").waitFor();
  await force(page);
  for (const kind of [CONTROLS, CARDS, PILLS]) check((await page.locator(kind).count()) > 1, `nothing to compare at ${kind}`);
  for (const odd of await oddOnes(page)) check(false, odd);
  const rest = await looks(page, "rest", ["background-color", "border-top-color"]);
  for (const [state, least, props] of [
    ["hover", 8, ["background-color", "border-top-color"]],
    ["focus", 9, ["outline-style", "outline-width", "outline-color", "outline-offset"]],
    ["disabled", 5, ["opacity", "cursor", "background-color", "border-top-color"]],
  ]) {
    const got = await looks(page, state, props);
    const all = Object.values(got);
    check(all.length >= least, `only ${all.length} parts have the state ${state}`);
    check(new Set(all).size === 1, `the parts differ in the state ${state}: ${JSON.stringify(got)}`);
    if (state === "hover") for (const [part, look] of Object.entries(got)) check(look !== rest[part], `${part} looks the same under the mouse`);
    if (state === "focus") check(all.every((l) => l.startsWith("solid 2px")), `a part has no focus ring: ${JSON.stringify(got)}`);
  }
  const heights = await page.evaluate((controls) => [...document.querySelectorAll(controls)].filter((e) => e.tagName !== "TEXTAREA").map((e) => e.getBoundingClientRect().height), CONTROLS);
  check(new Set(heights).size === 1, `the controls are ${[...new Set(heights)].join(", ")} px tall`);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, "parts.png"), fullPage: true });
}

async function library(page, base, screen) {
  const items = page.locator(".library-list > li");
  const at = () => page.evaluate(() => globalThis.location.hash);
  await page.goto(`${base}#/library`);
  await items.first().waitFor();
  const all = await items.count();
  for (const odd of await oddOnes(page)) check(false, `${screen} library: ${odd}`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `${screen} library: ${over} px wider than the screen`);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${screen}-library.png`) });

  await page.getByLabel("Tipo", { exact: true }).selectOption("paper");
  const papers = await items.count();
  check(papers > 0 && papers < all, `${screen}: ${papers} of ${all} items are papers`);
  check((await at()) === "#/library?type=paper", `${screen}: the address is ${await at()}`);
  await page.reload();
  await items.first().waitFor();
  check((await items.count()) === papers, `${screen}: a load loses the filter`);
  await page.locator('.library-list a[href^="#/stages/"]').first().click();
  await page.goBack();
  await items.first().waitFor();
  check((await items.count()) === papers, `${screen}: the way back loses the filter`);

  await page.getByLabel("Nível", { exact: true }).selectOption("beginner");
  const out = page.locator(".empty-state button");
  check((await out.count()) === 2, `${screen}: an empty result offers ${await out.count()} ways out`);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${screen}-library-empty.png`) });
  await out.first().click();
  check((await items.count()) > 0, `${screen}: the way out of an empty result shows nothing`);
  await page.getByRole("button", { name: "Limpar os filtros" }).click();
  check((await items.count()) === all && (await at()) === "#/library", `${screen}: clearing the filters does not show everything`);
}

const dir = mkdtempSync(join(tmpdir(), "perceptron-parts-"));
let server, browser;
try {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  await build({ logLevel: "error", build: { outDir: dir, emptyOutDir: true, rollupOptions: { input: "parts.html" } } });
  server = await preview({ logLevel: "error", build: { outDir: dir }, preview: { host: "127.0.0.1", port: Number(process.env.PORT || 0) } });
  const base = `http://127.0.0.1:${server.httpServer.address().port}/parts.html`;
  browser = await launch();
  const open = async (width, height) => {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    page.setDefaultTimeout(10_000);
    page.on("pageerror", (e) => check(false, String(e)));
    return page;
  };
  const runs = await Promise.allSettled([
    open(1240, 900).then((p) => sideBySide(p, base)),
    open(1440, 900).then((p) => library(p, base, "desktop")),
    open(390, 844).then((p) => library(p, base, "phone")),
  ]);
  for (const r of runs) if (r.status === "rejected") check(false, r.reason instanceof Error ? r.reason.message : String(r.reason));
} catch (e) {
  check(false, e instanceof Error ? e.message : String(e));
} finally {
  await browser?.close();
  await server?.close();
  rmSync(dir, { recursive: true, force: true });
}
if (failures === 0) console.log("parts: ok, one size, corner, spacing and look per state; the library filters at 2 widths");
process.exit(failures === 0 ? 0 : 1);
