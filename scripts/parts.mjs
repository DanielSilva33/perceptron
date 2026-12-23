// Parts: every shared part of src/ui side by side in a real Chrome, at rest, under the mouse, with the focus, on and
// disabled. They must have one size, one corner, one spacing and one look per state. Then the library and
// the glossary, with sample content, in the same browser: the filters and the pages must work before the site has enough for them.
//
//   ULTRON_PLAYWRIGHT=<path to playwright> node scripts/parts.mjs
//   SHOT_DIR=<dir>     also saves the screenshots: parts.png, and the library and the glossary at both widths
//   PORT, PERCEPTRON_CHROME  as in smoke.mjs; a port that is taken gives the next one
//
// It builds parts.html in a temporary folder. The site's own build does not have it.
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, preview } from "vite";
import { launch } from "./chromium.mjs";
import { badDrawings, CARDS, CONTROLS, oddOnes, PILLS } from "./look.mjs";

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
  check((await page.locator(".drawing").count()) === 3, "a kind of drawing is not on the page");
  for (const bad of await badDrawings(page)) check(false, `the drawing ${bad}`);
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

/** 132 terms in pages: with the mouse and the keyboard, after a load and the way back, with a search, and from a link to one. */
async function glossary(page, base, screen) {
  const first = page.locator(".glossary .term dt").first();
  const count = page.locator(".glossary-count");
  const pages = page.getByRole("navigation", { name: "Páginas" });
  const button = (name) => pages.getByRole("button", { name, exact: true });
  const size = pages.getByLabel("Por página", { exact: true });
  const fits = async (why) => {
    for (const odd of await oddOnes(page)) check(false, `${screen} glossary, ${why}: ${odd}`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `${screen} glossary, ${why}: ${over} px wider than the screen`);
  };
  // The two sides of the pages are the edges of the cards: the choice of the size at the left, the last number at the right.
  const sides = async (why) => {
    const box = await pages.evaluate((nav) => {
      const rect = (e) => {
        const { left, right, top, bottom } = e.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return { card: rect(document.querySelector(".glossary .term")), label: rect(nav.querySelector("label")), select: rect(nav.querySelector("select")), buttons: [...nav.querySelectorAll("button")].map(rect), all: [...nav.querySelectorAll("button, li")].map(rect) };
    });
    const { card, label, select, buttons, all } = box;
    const near = (a, b) => Math.abs(a - b) < 1;
    const side = (ok, what) => check(ok, `${screen} glossary, ${why}: ${what}: ${JSON.stringify(box)}`);
    side(near(select.left, card.left) && near(label.left, card.left), '"Por página" is not at the left edge of the cards');
    side(near(buttons.at(-1).right, card.right), "the last button is not at the right edge of the cards");
    if (screen === "phone") {
      side(buttons.every((b) => b.top >= select.bottom), 'the buttons are not under "Por página"');
      // Each line of them ends at the right edge, with a button or with the "…" between two numbers.
      for (const { top } of buttons) side(near(Math.max(...all.filter((b) => near(b.top, top)).map((b) => b.right)), card.right), "a line of buttons does not end at the right edge of the cards");
    } else {
      side(buttons.every((b) => near(b.bottom, select.bottom) && b.left > select.right), 'the buttons are not in one line with "Por página", after it');
    }
  };
  const shows = async (why, said, term, query) => {
    await page.waitForFunction((s) => document.querySelector(".glossary-count")?.textContent === s, said, { timeout: 2000 })
      .catch(async () => check(false, `${screen}, ${why}: the glossary says "${await count.textContent()}", not "${said}"`));
    check((await first.textContent()) === term, `${screen}, ${why}: the first term is ${await first.textContent()}, not ${term}`);
    const hash = await page.evaluate(() => globalThis.location.hash);
    check(hash === `#/glossary${query}`, `${screen}, ${why}: the address is ${hash}`);
  };
  const onTop = async (why) => {
    const { focus, top, bar } = await page.evaluate(() => ({
      focus: document.activeElement?.className ?? "", top: document.querySelector(".glossary-count").getBoundingClientRect().top,
      bar: globalThis.innerWidth <= 760 ? document.querySelector(".side").getBoundingClientRect().bottom : 0,
    }));
    check(focus.includes("glossary-count") && top >= bar && top < 400, `${screen}, ${why}: he is not at the top of the list: the focus is on "${focus}" and the count at ${top} px`);
  };

  await page.goto(`${base}#/glossary`);
  await shows("at first", "1 a 25 de 132 termos", "Termo 001", "");
  check((await size.inputValue()) === "25" && await button("Anterior").isDisabled(), `${screen}: the glossary does not start at the first page of 25`);
  await button("Próxima").click();
  await shows("the next page", "26 a 50 de 132 termos", "Termo 026", "?page=2");
  await onTop("the next page");
  await pages.scrollIntoViewIfNeeded();
  await fits("page 2");
  await sides("page 2");
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${screen}-glossary-pages.png`) });

  // With the keyboard: from one control to the next, in the order they are seen.
  await size.focus();
  for (const name of ["Anterior", "Próxima", "Página 1", "Página 2", "Página 3"]) {
    await page.keyboard.press("Tab");
    check(await button(name).evaluate((e) => e === document.activeElement && globalThis.getComputedStyle(e).outlineStyle === "solid"), `${screen}: Tab does not go to "${name}" with a ring on it`);
  }
  await page.keyboard.press("Enter");
  await shows("page 3 with the keyboard", "51 a 75 de 132 termos", "Termo 051", "?page=3");
  await onTop("page 3 with the keyboard");

  await size.focus();
  await size.selectOption("10");
  await shows("10 for each page", "51 a 60 de 132 termos", "Termo 051", "?page=6&size=10");
  check(await size.evaluate((e) => e === document.activeElement && e.getBoundingClientRect().bottom <= globalThis.innerHeight), `${screen}: another size takes the choice from under his hand`);
  const numbers = await pages.locator("li").allTextContents();
  check(numbers.join(" ") === "1 … 5 6 7 … 14", `${screen}: 14 pages show as ${numbers.join(" ")}`);
  const { width, height } = page.viewportSize();
  // The smallest phone too: the sizes are the ones of a phone there.
  for (const at of screen === "phone" ? [320, width] : [width]) {
    await page.setViewportSize({ width: at, height });
    await fits(`14 pages at ${at} px`);
    await sides(`14 pages at ${at} px`);
    if (SHOTS) await pages.screenshot({ path: join(SHOTS, `${screen}-pages-${at}.png`) });
  }
  await page.reload();
  await shows("after a load", "51 a 60 de 132 termos", "Termo 051", "?page=6&size=10");
  await page.evaluate(() => { globalThis.location.hash = "#/library"; });
  await page.locator(".library").waitFor();
  await page.goBack();
  await shows("on the way back", "51 a 60 de 132 termos", "Termo 051", "?page=6&size=10");

  await page.getByRole("searchbox").fill("termo 1");
  await shows("a search", "1 a 10 de 33 termos (132 ao todo)", "Termo 100", "?size=10&q=termo+1");
  await page.getByRole("searchbox").fill("termo 13");
  await shows("a search with one page", "3 de 132 termos", "Termo 130", "?size=10&q=termo+13");
  check(!(await pages.isVisible()), `${screen}: three terms have pages`);

  await page.goto(`${base}#/glossary/term-090`);
  await shows("a link to a term", "76 a 100 de 132 termos", "Termo 076", "/term-090");
  check(await page.locator("#term-term-090").evaluate((e) => e === document.activeElement && e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= globalThis.innerHeight), `${screen}: a link to a term does not go to it on its page`);
  await button("Página 1").click();
  await shows("the first page, from a term", "1 a 25 de 132 termos", "Termo 001", "/term-090?page=1");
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
    open(1440, 900).then((p) => glossary(p, base, "desktop")),
    open(390, 844).then((p) => glossary(p, base, "phone")),
  ]);
  for (const r of runs) if (r.status === "rejected") check(false, r.reason instanceof Error ? r.reason.message : String(r.reason));
} catch (e) {
  check(false, e instanceof Error ? e.message : String(e));
} finally {
  await browser?.close();
  await server?.close();
  rmSync(dir, { recursive: true, force: true });
}
if (failures === 0) console.log("parts: ok, one size, corner, spacing and look per state; the library filters and the glossary has its pages at 2 widths");
process.exit(failures === 0 ? 0 : 1);
