// Smoke: the built site in a real Chrome, at desktop and phone width. Every address, and every stage the menu lists,
// shows its page with no console error, no missing or refused file, no request to another host and nothing wider than
// the screen; the keyboard reaches the content and the phone menu opens and closes. With the storage blocked every page
// still opens and says so. A card of the roadmap is one link, anywhere on it; no title in the
// menu is cut; what he marks is on the roadmap after a load, and in the menu at once, and where he goes on follows
// his marks and not what he opened. A stage in
// preparation shows no progress. What is new in a stage he had finished is tagged in the trail, the menu and the page until he marks
// it, in the menu with a star, and neither cuts a title or breaks a word of it. A term in a lesson opens the glossary at it, and
// every control and card on a page has one size, corner and spacing. Every page is in the middle of the space beside the menu, and a stage has its index where both fit; each
// entry goes to its part, and the one being read follows the scroll. Every lesson shows a drawing, and the words in it fit, are
// apart and are not too small. In the library a filter, a mark and the way to the stage work on the real content, and what he
// marks and writes in a stage is there after a load and counted on the roadmap. axe finds nothing on any page, nor with the menu,
// an answer, a filter, a tag or a notice open. New stages need no change here.
//
//   ULTRON_PLAYWRIGHT=<path to playwright> node scripts/smoke.mjs     serves dist/
//   PORT=<port>                                                       serves it there; default: a free port
//   PERCEPTRON_CHROME=<path to a Chrome or Chromium>                  drives that one; default: the Chrome installed
//   SMOKE_URL=http://127.0.0.1:7740/ ...                              checks a running site instead, at any http or https address
//   SMOKE_WALK=light                                                  takes the light walk on this machine too
//   SHOT_DIR=<dir>                                                    also saves screenshots
//
// All of that is the full walk, for this machine only: it makes hundreds of requests, and a host on the internet takes them
// for an attack. A SMOKE_URL that is not this machine gets the light walk (light.mjs), and nothing gives it the full one.
//
// Playwright is not a dependency: ULTRON_PLAYWRIGHT points at an install.
//
// Exit 0: all is right. 2: the site was not judged, because the browser did not start or the host blocked the light walk.
// 1: any other failure.
import { mkdirSync } from "node:fs";
import { availableParallelism } from "node:os";
import { preview } from "vite";
import { barriers } from "./accessibility.mjs";
import { launch } from "./chromium.mjs";
import { isLight } from "./host.ts";
import { Blocked, counter, light } from "./light.mjs";
import { badDrawings, oddOnes } from "./look.mjs";
import { securityHeaders } from "./security-headers.ts";

const SHOTS = process.env.SHOT_DIR;
const HEADERS = securityHeaders();
// The pages that are always there. `h2` always shows; `empty` only until there are stages.
const PAGES = [
  { hash: "#/", name: "roadmap", h1: "Trilha", empty: "A trilha ainda está vazia" },
  { hash: "#/library", name: "library", h1: "Biblioteca", empty: "A biblioteca ainda está vazia" },
  { hash: "#/glossary", name: "glossary", h1: "Glossário", empty: "Nenhum termo ainda" },
  { hash: "#/stages/nope", name: "no-stage", h1: "Etapa não encontrada", h2: "Não existe etapa neste endereço" },
  { hash: "#/nope", name: "not-found", h1: "Página não encontrada", h2: "Nenhuma página neste endereço" },
];
const SCREENS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

let failures = 0;
// The light walk keeps its failures to the end: when the host blocks it, they come from the block and not from the site.
let held = null;
const fail = (msg) => {
  failures++;
  if (held) held.push(msg);
  else console.error(`smoke: FAIL ${msg}`);
};
const check = (ok, msg) => ok || fail(msg);

function port() {
  const p = Number(process.env.PORT || 0);
  if (!Number.isInteger(p) || p < 0 || p > 65535) throw new Error(`PORT is "${process.env.PORT}", not a port`);
  return p;
}

/** The site under test, from SMOKE_URL: null without one. The pages are hashes on it, so it cannot bring its own. */
function given() {
  const said = process.env.SMOKE_URL;
  if (!said) return null;
  const url = URL.canParse(said) ? new URL(said) : null;
  if (!url || !/^https?:$/.test(url.protocol)) throw new Error(`SMOKE_URL is "${said}", not an http or https address`);
  url.hash = "";
  return url.href;
}

/** The browser, before anything is asked of the site: without one the fault is this machine's, and the exit code says so. */
async function start(args) {
  try {
    return await launch(args);
  } catch (e) {
    // Only the first line: Playwright's message goes on with its whole log.
    const [why] = (e instanceof Error ? e.message : String(e)).split("\n");
    console.error(`smoke: the browser did not start, the site was not asked: ${why}`);
    process.exit(2);
  }
}

/** The commit the site says it was built from. Asked from here: the CSP lets no page ask. */
async function version(base, get = fetch) {
  const url = new URL("version.json", base);
  const res = await get(url, { signal: AbortSignal.timeout(10_000) });
  const commit = res.ok ? (await res.json().catch(() => null))?.commit : null;
  check(typeof commit === "string" && /^([0-9a-f]{7,64}|unknown)$/.test(commit), `${url} answers ${res.status} and names no commit`);
  return commit;
}

/** The licences go with what the site serves. No page links to them, so nothing else here would miss the file. */
async function licences(base) {
  const url = new URL("licenses.txt", base);
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  const said = res.ok ? await res.text() : "";
  for (const one of ["Daniel Silva", "CC BY 4.0", "The Harnaissance contributors", "SIL OPEN FONT LICENSE"]) check(said.includes(one), `${url} answers ${res.status} and does not have "${one}"`);
}

async function checkHeaders(res) {
  const got = await res.allHeaders();
  check(Object.keys(HEADERS).length >= 6, "docker/security-headers.conf lost a header");
  for (const [name, value] of Object.entries(HEADERS)) check(got[name.toLowerCase()] === value, `header ${name} is ${got[name.toLowerCase()]}`);
}

/** A page of its own context that reports everything that must not happen. `watch` takes the place of the route. */
async function open(browser, base, screen, watch) {
  const ctx = await browser.newContext({ ...SCREENS[screen], reducedMotion: "reduce" });
  const home = new URL(base).host;
  // Nothing leaves the machine, not even a request that is about to fail the run.
  if (watch) watch(ctx);
  else await ctx.route((url) => url.host !== home, (r) => {
    fail(`${screen}: request to another host: ${r.request().url()}`);
    return r.abort();
  });
  await ctx.exposeFunction("__refused", (v) => fail(`${screen}: refused by the CSP: ${v}`));
  await ctx.addInitScript(() => document.addEventListener("securitypolicyviolation", (e) => globalThis.__refused(`${e.violatedDirective} ${e.blockedURI}`)));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && fail(`${screen}: console error: ${m.text()}`));
  page.on("pageerror", (e) => fail(`${screen}: ${e}`));
  page.on("response", (r) => r.status() >= 400 && fail(`${screen}: ${r.status()} for ${r.url()}`));
  page.setDefaultTimeout(10_000);
  return page;
}

const heading = (page, level, name) => page
  .getByRole("heading", { level, name, exact: true })
  .waitFor()
  .catch(() => { throw new Error(`${page.url()} does not show the h${level} "${name}"`); });
const h1 = (page, name) => heading(page, 1, name);

/** A full load, as from a bookmark, to the end: an error after the first paint counts too. */
async function load(page, url) {
  await page.goto("about:blank");
  return page.goto(url, { waitUntil: "networkidle" });
}

async function openStages(page, base) {
  await load(page, base);
  await h1(page, "Trilha");
  return menuStages(page);
}

/** The stages, from the menu of the open page: a link's first span is the title its page must show. */
async function menuStages(page) {
  const stages = await page.locator('nav a[href^="#/stages/"]').evaluateAll((links) => links.map((a) => ({ hash: a.getAttribute("href"), h1: a.querySelector("span")?.textContent })));
  return stages.map((s) => {
    if (!s.h1) throw new Error(`the menu link to ${s.hash} has no title in a span`);
    return { ...s, name: s.hash.replace("#/stages/", "stage-") };
  });
}

/** Every image is fetched now, not when it scrolls into view: a missing one far down the page must fail the run too. */
async function fetchEveryImage(page) {
  const broken = await page.evaluate(() => Promise.all([...document.images].map((i) => {
    i.loading = "eager";
    return i.decode().then(() => null, () => i.src);
  })));
  for (const src of broken.filter(Boolean)) fail(`${page.url()}: the image ${src} does not load`);
}

/** Nothing on the page, as it is now, keeps out who uses a screen reader, a keyboard or his voice: what axe can tell of it. */
async function accessible(page, where) {
  for (const barrier of await barriers(page)) fail(`${where} at ${page.viewportSize().width} px: axe: ${barrier}`);
}

/** Returns how many stage pages still show their empty state: content lands in parts, so that is a count, not a failure. */
async function everyPage(page, base, screen, stages) {
  let emptyStages = 0;
  for (const p of [...PAGES, ...stages]) {
    await load(page, base + p.hash);
    await h1(page, p.h1);
    await fetchEveryImage(page);
    const empties = await page.locator("main .empty-state").count();
    // The roadmap says it is empty only while there are no stages.
    if (p.name === "roadmap" && stages.length > 0) check(empties === 0, `${screen} ${p.hash}: the roadmap lists ${stages.length} stages and still shows its empty state`);
    if (p.name.startsWith("stage-") && empties > 0) emptyStages++;
    if (p.h2) await heading(page, 2, p.h2);
    if (p.empty && stages.length === 0) await heading(page, 2, p.empty);
    check((await page.title()) === `${p.h1} · Perceptron`, `${screen} ${p.hash}: the tab says "${await page.title()}"`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `${screen} ${p.hash}: ${over} px wider than the screen`);
    for (const odd of await oddOnes(page)) fail(`${screen} ${p.hash}: ${odd}`);
    for (const bad of await badDrawings(page)) fail(`${screen} ${p.hash}: the drawing ${bad}`);
    const bare = await page.locator(".lesson:not(:has(figure))").count();
    check(bare === 0, `${screen} ${p.hash}: ${bare} lessons show no drawing`);
    await accessible(page, p.hash);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${screen}-${p.name}.png` });
  }
  return emptyStages;
}

/** What is on the thing with the focus. After a key, every page must show the same ring. */
const ring = (page) => page.evaluate(() => {
  const { outlineStyle, outlineWidth, outlineColor, outlineOffset } = globalThis.getComputedStyle(document.activeElement);
  return [outlineStyle, outlineWidth, outlineColor, outlineOffset].join(" ");
});
const focusIsOn = (page, selector) => page.evaluate((s) => document.activeElement?.matches(s) ?? false, selector);

async function desktop(page, base, stages) {
  await checkHeaders(await page.goto(base));

  await page.keyboard.press("Tab");
  check(await focusIsOn(page, ".skip-link"), "the first Tab does not reach the skip link");
  await page.keyboard.press("Enter");
  check(await focusIsOn(page, "main"), "the skip link does not move the focus to the content");

  const nav = page.getByRole("navigation", { name: "Principal" });
  for (const name of ["Biblioteca", "Glossário", "Trilha"]) {
    await nav.getByRole("link", { name, exact: true }).click();
    await h1(page, name);
    check((await nav.locator('[aria-current="page"]').textContent()) === name, `the menu does not mark ${name} as the open page`);
  }
  // Without this, a menu that lost its stages would look like a site that has none.
  if (stages.length === 0) check(await page.getByText("Nenhuma etapa ainda.").isVisible(), "the menu lists no stage and does not say there are none yet");
  const font = await page.evaluate(() => document.fonts.load("500 13px 'IBM Plex Mono'").then((f) => f.length));
  check(font === 1, "the mono font did not load");
}

async function phone(page, base) {
  await page.goto(base);
  await h1(page, "Trilha");
  const body = page.locator("#side-body");
  check(!(await body.isVisible()), "the phone menu is open before anyone opens it");
  const openMenu = () => page.getByRole("button", { name: "Menu", exact: true }).tap();
  await openMenu();
  check(await body.isVisible(), "the phone menu does not open");
  await accessible(page, "the open menu");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/phone-menu.png` });
  await page.keyboard.press("Escape");
  check(!(await body.isVisible()), "Escape leaves the phone menu open");
  check(await focusIsOn(page, ".side-toggle"), "closing the phone menu loses the focus");
  await openMenu();
  await body.getByRole("link", { name: "Trilha", exact: true }).tap();
  check(!(await body.isVisible()), "the phone menu stays open after a tap on the page already open");
  check(await focusIsOn(page, ".side-toggle"), "a tap on the page already open loses the focus");
  await openMenu();
  await body.getByRole("link", { name: "Glossário", exact: true }).tap();
  await h1(page, "Glossário");
  check(!(await body.isVisible()), "the phone menu stays open after a navigation");
}

/** The whole card of a stage is its link: the hand and the hover at its far corner, one stop of the keyboard, a ring on it. */
async function cards(page, base, stages) {
  await load(page, base);
  const all = page.locator(".roadmap-list > li");
  check((await all.count()) === stages.length, `the roadmap has ${await all.count()} cards for ${stages.length} stages`);
  if (stages.length === 0) return;
  const bare = await page.locator('.roadmap-list > li[data-state="preparing"]').evaluateAll((rows) => rows
    .filter((r) => r.querySelector(".stage-facts").textContent !== "Em preparação" || r.querySelector("progress, .pill"))
    .map((r) => r.textContent));
  check(bare.length === 0, `a stage in preparation shows progress: ${bare.join("; ")}`);
  const card = all.last().locator("a");
  await card.scrollIntoViewIfNeeded();
  const look = () => card.evaluate((a) => {
    const { backgroundColor, borderColor, cursor, outlineStyle } = globalThis.getComputedStyle(a);
    return { surface: `${backgroundColor} ${borderColor}`, cursor, outlineStyle };
  });
  await page.mouse.move(0, 0);
  const rest = await look();
  const { width, height } = await card.boundingBox();
  const corner = { x: width - 12, y: height - 6 };
  await card.hover({ position: corner });
  const hover = await look();
  check(hover.cursor === "pointer", `the cursor on a card is ${hover.cursor}`);
  check(hover.surface !== rest.surface, "a card looks the same under the mouse");
  await page.mouse.move(0, 0);

  await page.locator(".roadmap-continue").focus();
  for (const { hash } of stages) {
    await page.keyboard.press("Tab");
    check(await focusIsOn(page, `.roadmap-list a[href="${hash}"]`), `Tab does not go from one card to the next, at ${hash}`);
  }
  const focus = await look();
  check(focus.outlineStyle === "solid", "a card does not show the focus");
  await card.click({ position: corner });
  await h1(page, stages.at(-1).h1);
}

/** Every title in the menu, and the page's name in the phone's bar, is whole at any width, and no word of it is broken in two. */
async function menuTitles(page, base, stages) {
  const size = page.viewportSize();
  for (const width of [320, 390, 760, 761, 1024, 1440]) {
    await page.setViewportSize({ width, height: size.height });
    for (const s of stages) {
      await page.goto(base + s.hash);
      await h1(page, s.h1);
      if (width <= 760) await page.getByRole("button", { name: "Menu", exact: true }).click();
      const cut = await page.locator(".menu-item > span, .side-page").evaluateAll((all) => all
        .filter((e) => e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight)
        .filter((e) => e.checkVisibility() && globalThis.getComputedStyle(e).display !== "inline")
        .map((e) => e.textContent));
      check(cut.length === 0, `at ${width} px the menu cuts ${cut.join(", ")}`);
      const broken = await page.locator(".menu-item > span:first-of-type, .side-page").evaluateAll((all) => all.filter((e) => e.checkVisibility()).flatMap((e) => {
        const words = [];
        const texts = document.createTreeWalker(e, globalThis.NodeFilter.SHOW_TEXT);
        while (texts.nextNode()) {
          // A line may end after a hyphen, so what comes after it is a word of its own.
          for (const { 0: word, index: at } of texts.currentNode.data.matchAll(/[^\s-]+-*|-+/g)) {
            const range = document.createRange();
            range.setStart(texts.currentNode, at);
            range.setEnd(texts.currentNode, at + word.length);
            if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) words.push(`"${word}" of "${e.textContent}"`);
          }
        }
        return words;
      }));
      check(broken.length === 0, `${s.hash} at ${width} px: the menu breaks inside the word ${broken.join(", ")}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(over <= 0, `${s.hash}: ${over} px wider than a screen of ${width}`);
      // The next page may be this one again, and only a navigation closes the menu.
      if (width <= 760) await page.keyboard.press("Escape");
    }
  }
  await page.setViewportSize(size);
}

/** Goes to the first lesson of the site from the roadmap, marks it, and finds the mark there after a load. */
async function study(page, base, stages) {
  for (const s of stages) {
    await load(page, base + s.hash);
    const lesson = page.locator(".lesson").first();
    if ((await lesson.count()) === 0) continue;
    const title = await lesson.locator("h3").first().textContent();
    const mark = lesson.getByRole("checkbox");
    await page.goto(base);
    const go = page.locator(".roadmap-continue");
    const said = await go.textContent();
    check(said.includes(s.h1) && said.includes(title), `the continue card says "${said}", not ${s.h1} and ${title}`);
    await go.focus();
    await page.keyboard.press("Enter");
    await h1(page, s.h1);
    check(await focusIsOn(page, ".lesson"), "the continue card does not open the page at the lesson");
    check((await ring(page)).startsWith("solid 2px"), `the lesson he opens with the keyboard has the ring ${await ring(page)}`);
    const top = await lesson.evaluate((e) => e.getBoundingClientRect().top - (globalThis.innerWidth <= 760 ? document.querySelector(".side").getBoundingClientRect().bottom : 0));
    check(top >= 0 && top < 100, `the lesson opens ${top} px from the top of the page`);

    const menu = page.locator(`.menu-item[href="${s.hash}"] .stage-status-icon`);
    const before = await menu.innerHTML();
    await mark.check();
    check((await menu.innerHTML()) !== before, `${s.hash}: a lesson is marked and the menu shows the same state`);
    await load(page, base);
    check(!(await page.locator(".roadmap-top").textContent()).includes(title), "the roadmap still sends him to the lesson he has just marked");
    const row = page.locator(`.roadmap-list > li:has(a[href="${s.hash}"])`);
    check((await row.getAttribute("data-state")) !== "not_started", `${s.hash}: a lesson is marked and the roadmap says the stage is not started`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-started.png`, fullPage: true });
    await page.goto(base + s.hash);
    await mark.uncheck();
    return;
  }
}

/** With a save that says he had finished every stage before all it has now, everything to mark is new until he marks it. */
async function news(page, base, stages) {
  await page.evaluate((ids) => {
    const none = { lesson: [], item: [], exercise: [], question: [] };
    globalThis.localStorage.setItem("perceptron.progress", JSON.stringify({ version: 2, done: none, finished: Object.fromEntries(ids.map((id) => [id, none])), last: null, notes: {} }));
  }, stages.map((s) => s.hash.replace("#/stages/", "")));
  await load(page, base);
  const written = await page.locator('.roadmap-list > li:not([data-state="preparing"]) a').evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  const tagged = (where) => page.locator(where).evaluateAll((all) => all.filter((a) => a.querySelector(".pill-new, .stage-status-new")).map((a) => a.getAttribute("href")));
  for (const where of [".stage-card", ".menu-item"]) check((await tagged(where)).join() === written.join(), `${where}: the tag is on ${await tagged(where)}, and what is new is in ${written}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-new.png` });
  await accessible(page, "the roadmap with what is new");
  // One screen is enough: it goes through every width.
  if (page.viewportSize().width > 760) await menuTitles(page, base, stages.filter((s) => written.includes(s.hash)));
  for (const s of stages.filter((one) => written.includes(one.hash))) {
    await load(page, base + s.hash);
    const card = page.locator(".stage .card:has(.pill-new)");
    check((await card.count()) > 0 && await page.locator(".stage-head .pill-new").isVisible(), `${s.hash}: the page does not tag what is new`);
    for (const odd of await oddOnes(page)) fail(`${s.hash}, with what is new: ${odd}`);
    await accessible(page, `${s.hash}, with what is new`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-new-${s.name}.png` });
    for (let left = await card.count(); left > 0; left--) await card.first().getByRole("checkbox").check();
    await accessible(page, `${s.hash}, all marked`);
    check((await page.locator(".pill-new").count()) === 0, `${s.hash}: all is marked and the page still has a tag`);
    check((await page.locator(`.menu-item[href="${s.hash}"] .stage-status-new`).count()) === 0, `${s.hash}: all is marked and the menu still has a star`);
  }
  await load(page, base);
  if (written.length > 0) check((await page.locator(".roadmap-continue").count()) === 0 && await page.getByText("Você concluiu tudo o que há hoje").isVisible(), "all is marked and the roadmap does not say so");
  await accessible(page, "the roadmap with all done");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-all-done.png` });
  await page.evaluate(() => globalThis.localStorage.clear());
}

/** A term in a lesson opens the glossary at that term; a search there finds it, and one that finds nothing has a way out. */
async function terms(page, base, stages) {
  for (const s of stages) {
    await load(page, base + s.hash);
    const link = page.locator('.lesson a[href^="#/glossary/"]').first();
    if ((await link.count()) === 0) continue;
    const id = (await link.getAttribute("href")).replace("#/glossary/", "");
    await link.focus();
    await page.keyboard.press("Enter");
    await h1(page, "Glossário");
    check((await ring(page)).startsWith("solid 2px"), `the term he opens with the keyboard has the ring ${await ring(page)}`);
    check(await focusIsOn(page, `#term-${id}`), `the link to the term ${id} does not open the glossary at it`);
    const term = page.locator(`#term-${id}`);
    check(await term.evaluate((e) => e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= globalThis.innerHeight), `the term ${id} is out of the screen`);
    const field = page.getByRole("searchbox");
    await field.fill("");
    await field.pressSequentially(await term.locator("dt").textContent());
    check(await term.isVisible(), `a search for the term ${id} does not find it`);
    await page.reload();
    await term.waitFor();
    // The same link again, as another term has it: first with a search in the address, then with nothing new in it.
    for (const why of ["after a search", "with the address the same"]) {
      await field.focus();
      await page.evaluate((hash) => {
        const a = document.body.appendChild(document.createElement("a"));
        a.href = hash;
        a.click();
        a.remove();
      }, `#/glossary/${id}`);
      await page.waitForFunction((at) => document.activeElement?.id === at, `term-${id}`, { timeout: 2000 })
        .catch(() => fail(`a link to the term ${id}, already in the address, does not go to it ${why}`));
    }
    await field.fill("zzzz");
    await page.locator(".empty-state").waitFor();
    await accessible(page, "a search that finds no term");
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-no-term.png` });
    await page.locator(".empty-state button").click();
    check((await field.inputValue()) === "" && await term.isVisible(), "clearing a search does not bring the terms back");
    return;
  }
  check(stages.length === 0, "no lesson has a link to a term, so nothing tried one");
}

/** Every page is in the middle of the space beside the menu, with its title; the index is there only where it fits whole. */
async function middle(page, base, stages) {
  const seen = { yes: 0, no: 0 };
  for (const p of [...PAGES, ...stages]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base + p.hash);
    await h1(page, p.h1);
    const index = page.locator(".stage-index");
    const written = p.name.startsWith("stage-") && (await page.locator(".stage-head .progress").count()) > 0;
    seen[written ? "yes" : "no"]++;
    // 1408 is where they begin to fit: the menu, the page's padding, the content, the gap and the index.
    for (const width of [390, 1280, 1407, 1408, 1440, 1920]) {
      const at = `${p.hash} at ${width} px`;
      await page.setViewportSize({ width, height: 900 });
      const got = await page.evaluate(() => {
        const box = (s) => {
          const e = document.querySelector(s);
          return e?.checkVisibility() ? e.getBoundingClientRect() : null;
        };
        const [main, column, aside, title] = ["main", ".page-column", ".page-aside", "h1"].map(box);
        const root = document.documentElement;
        return {
          left: column.left - main.left, right: main.right - (aside ?? column).right, column: column.width, title: title.left - column.left,
          aside: aside?.width ?? 0, gap: aside ? aside.left - column.right : 0, over: root.scrollWidth - root.clientWidth,
        };
      });
      check(Math.abs(got.left - got.right) <= 1, `${at}: ${got.left} px on the left and ${got.right} on the right`);
      check(got.title === 0, `${at}: the title starts ${got.title} px from the content`);
      check(got.over <= 0, `${at}: ${got.over} px wider than the screen`);
      const shows = written && width >= 1408;
      check((await index.isVisible()) === shows, `${at}: the index is ${shows ? "not there" : "there"}`);
      if (shows) check(got.column === 860 && got.gap === 48 && got.aside === 212, `${at}: the content is ${got.column} px, the gap ${got.gap} and the index ${got.aside}`);
      if (SHOTS && [1440, 1920].includes(width)) await page.screenshot({ path: `${SHOTS}/middle-${width}-${p.name}.png` });
    }
  }
  check(stages.length === 0 || seen.yes > 0, "no stage is written, so nothing tried an index");
}

/** Each entry of an index goes to its part with the keyboard and the way back works; the one being read follows the scroll. */
async function index(page, base, stages) {
  const nav = page.getByRole("navigation", { name: "Nesta etapa" });
  const current = () => nav.locator("[aria-current]").evaluateAll((all) => all.map((a) => a.getAttribute("href")).join());
  const reads = (hash, why) => page.waitForFunction((h) => [...document.querySelectorAll(".stage-index [aria-current]")].map((a) => a.getAttribute("href")).join() === h, hash, { timeout: 2000 })
    .catch(async () => fail(`${why}: the index says he reads "${await current()}", not "${hash}"`));
  for (const s of stages) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, base + s.hash);
    if (!(await nav.isVisible())) continue;
    const links = await nav.locator("a").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    let before = s.hash;
    for (const to of links) {
      await nav.locator(`a[href="${to}"]`).focus();
      await page.keyboard.press("Enter");
      await reads(to, `${to} from the keyboard`);
      const got = await page.evaluate(() => ({ hash: globalThis.location.hash, id: document.activeElement.id, top: document.activeElement.getBoundingClientRect().top, height: globalThis.innerHeight }));
      const id = to.replace(`${s.hash}/`, "").replace(/^section:/, "");
      check(got.hash === to && [id, `lesson-${id}`].includes(got.id), `${to}: the address is ${got.hash} and the focus is on ${got.id}`);
      check(got.top >= 0 && got.top < got.height - 40, `${to}: the part is ${got.top} px from the top of the screen`);
      check((await ring(page)).startsWith("solid 2px"), `${to}: the part has the ring ${await ring(page)}`);
      await page.goBack();
      await page.waitForFunction((h) => globalThis.location.hash === h, before);
      if (before !== s.hash) await reads(before, `the way back from ${to}`);
      await page.goForward();
      await reads(to, `forward to ${to}`);
      before = to;
    }
    // The entry of the address he is at, after a scroll away from it.
    await page.evaluate(() => globalThis.scrollTo(0, 0));
    await reads("", `${s.hash} at its top`);
    await nav.locator("a").last().click();
    await reads(links.at(-1), `${links.at(-1)} again`);

    // Down the page, all of it goes by in order; on a low screen the index is taller than it, and keeps the entry in view.
    await page.setViewportSize({ width: 1440, height: 420 });
    // From a new load: where an address opened the page, the index names that part, and the walk may stop at that very pixel.
    await load(page, base + s.hash);
    await reads("", `${s.hash} at its top`);
    const walk = await page.evaluate(async () => {
      const list = document.querySelector(".stage-index");
      const seen = [];
      const hidden = [];
      const root = document.documentElement;
      const frame = () => new Promise((r) => globalThis.requestAnimationFrame(() => globalThis.setTimeout(r)));
      for (let y = 0, end = root.scrollHeight - root.clientHeight; ; y = Math.min(y + 60, end)) {
        globalThis.scrollTo(0, y);
        await frame();
        const a = list.querySelector("[aria-current]");
        if (a && seen.at(-1) !== a.getAttribute("href")) {
          seen.push(a.getAttribute("href"));
          const [e, l] = [a.getBoundingClientRect(), list.getBoundingClientRect()];
          if (e.top < l.top - 1 || e.bottom > l.bottom + 1 || l.top < 0 || l.bottom > globalThis.innerHeight) hidden.push(a.textContent);
        }
        if (y >= end) return { seen, hidden, tall: list.scrollHeight > list.clientHeight };
      }
    });
    check(walk.seen.join() === links.join(), `${s.hash}: down the page the index says he reads ${walk.seen.join(", ")}`);
    check(walk.hidden.length === 0, `${s.hash}: the index hides the entry he reads: ${walk.hidden.join(", ")}`);
    if (links.length > 9) check(walk.tall, `${s.hash}: the index of ${links.length} entries does not scroll by itself on a low screen`);

    const lesson = page.locator(".lesson").first();
    if ((await lesson.count()) === 0) continue;
    const mark = nav.locator("a").first();
    const look = () => mark.evaluate((a) => `${a.querySelector("span").textContent} ${globalThis.getComputedStyle(a.querySelector(".menu-mark circle")).fill}`);
    const toDo = await look();
    await lesson.getByRole("checkbox").check();
    const done = await look();
    check(toDo.includes("(não concluída) none") && done.includes("(concluída) rgb(232, 255, 89)"), `${s.hash}: the mark of a lesson is "${toDo}", then "${done}"`);
    await lesson.getByRole("checkbox").uncheck();
  }
}

/** The library with the real content: a filter shows only its own, and an item marked there is marked in its stage and after a load. */
async function library(page, base, stages) {
  await load(page, `${base}#/library`);
  await h1(page, "Biblioteca");
  if (stages.length === 0) return;
  const items = page.locator(".library-list > li");
  const pick = (name, option) => page.getByLabel(name, { exact: true }).selectOption({ label: option });
  const fits = async (why) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `the library ${why}: ${over} px wider than the screen`);
    for (const odd of await oddOnes(page)) fail(`the library ${why}: ${odd}`);
    await accessible(page, `the library ${why}`);
  };
  const all = await page.locator(".library-count p").textContent();
  await pick("Tipo", "Vídeo");
  await page.waitForFunction((was) => document.querySelector(".library-count p").textContent !== was, all);
  const others = await items.evaluateAll((rows) => rows.filter((r) => ![...r.querySelectorAll(".pill")].some((p) => p.textContent === "Vídeo")).map((r) => r.querySelector("h2").textContent));
  check((await items.count()) > 0 && others.length === 0, `the library shows ${await items.count()} videos, and these are not: ${others.join("; ")}`);
  await fits("with a filter");
  await page.getByRole("button", { name: "Limpar os filtros" }).click();
  check((await page.locator(".library-count p").textContent()) === all, "clearing the filters does not bring every item back");

  const id = await items.first().getAttribute("id");
  const mark = page.locator(`[id="${id}"]`).getByRole("checkbox");
  await mark.check();
  await items.first().locator('a[href^="#/stages/"]').click();
  await page.locator(".stage").waitFor();
  check(await mark.isChecked(), `${id} is marked in the library and not in its stage`);
  await load(page, `${base}#/library?done=yes`);
  const done = await items.evaluateAll((rows) => rows.map((r) => r.id).join());
  check(done === id, `with ${id} marked, the library lists as done "${done}"`);
  await fits("with what is done");
  await mark.uncheck();
  await load(page, `${base}#/library?done=yes`);
  check((await items.count()) === 0 && await page.locator(".empty-state").isVisible(), "a mark taken back in the library is there after a load");
}

/** What he does at the end of a stage stays: the exercise, a question with its answer open, and a note. The roadmap counts the marks. */
async function keeps(page, base, stages) {
  const total = async () => {
    await load(page, base);
    return (await page.locator(".roadmap-total p.muted").textContent()).split(" ")[0];
  };
  for (const s of stages) {
    await load(page, base + s.hash);
    const question = page.locator(".stage-list > li:has(.question)").first();
    if ((await question.count()) === 0) continue;
    const answer = question.locator('[id^="answer-"]');
    check(!(await answer.isVisible()), `${s.hash}: an answer shows before he asks`);
    await question.getByRole("button", { name: "Ver a resposta" }).click();
    check(await answer.isVisible(), `${s.hash}: the answer does not open`);
    await accessible(page, `${s.hash}, with an answer open`);
    await question.getByRole("button", { name: "Esconder a resposta" }).click();
    check(!(await answer.isVisible()), `${s.hash}: the answer does not close`);
    const marks = [question.getByRole("checkbox"), page.getByRole("checkbox", { name: /^Exercício concluído/ })];
    const note = page.getByRole("textbox", { name: "Suas notas" });
    for (const mark of marks) await mark.check();
    await note.fill("Uma nota de teste.");
    await load(page, base + s.hash);
    for (const mark of marks) check(await mark.isChecked(), `${s.hash}: a mark is lost after a load`);
    check((await note.inputValue()) === "Uma nota de teste.", `${s.hash}: the note is lost after a load`);
    check((await page.locator(".stage-head").textContent()).includes(`${marks.length} de `), `${s.hash}: the head of the stage does not count ${marks.length} marks`);
    const counted = await total();
    check(counted === String(marks.length), `the roadmap counts ${counted} steps for ${marks.length} marks`);
    await page.goto(base + s.hash);
    for (const mark of marks) await mark.uncheck();
    await note.fill("");
    const left = await total();
    check(left === "0", `the roadmap counts ${left} steps with every mark taken back`);
    return;
  }
  check(stages.length === 0, "no stage has a question, so nothing tried a mark or a note");
}

const NOTICE = "Seu progresso não está sendo salvo";

/** The roadmap goes on from what he marked, whatever he opened, before and after a load; and nobody is told of a problem there is not. */
async function goesOn(page, base, stages) {
  const says = async (when, stage, title) => {
    for (const again of [false, true]) {
      if (again) await page.reload();
      await h1(page, "Trilha");
      const said = await page.locator(".roadmap-continue").textContent();
      check(said.includes(stage.h1) && said.includes(title), `${when}${again ? ", after a load" : ""}, the continue card says "${said}", not ${stage.h1} and ${title}`);
    }
  };
  /** Opens a stage from the roadmap, reads to its end, does what is asked there and goes back. */
  const visit = async (stage, act) => {
    await page.locator(`.roadmap-list a[href="${stage.hash}"]`).click();
    await h1(page, stage.h1);
    await page.locator(".stage-end").scrollIntoViewIfNeeded();
    await act?.();
    await page.goBack();
  };
  const titles = async (stage) => {
    await load(page, base + stage.hash);
    return page.locator(".lesson h3").allTextContents();
  };
  const mark = page.locator(".lesson").first().getByRole("checkbox");
  const [first, one, two, , , five] = stages;
  if (five) {
    const [start] = await titles(first);
    const [, second] = await titles(one);
    await load(page, base);
    await visit(two);
    await says("with nothing marked and stage 2 opened", first, start);
    await visit(one, () => mark.check());
    await visit(five);
    await says("with lesson 1 of stage 1 marked and stage 5 opened", one, second);
    await visit(one, () => mark.uncheck());
    await says("with the mark taken back", first, start);
  }
  await load(page, base);
  check((await page.getByText(NOTICE).count()) === 0, "the site says the progress is not saved, and it is");
}

async function blockedStorage(page, base, stages) {
  await page.addInitScript(() => Object.defineProperty(globalThis, "localStorage", { get() { throw new globalThis.DOMException("denied", "SecurityError"); } }));
  for (const p of [...PAGES, ...stages]) {
    await load(page, base + p.hash);
    await h1(page, p.h1);
    check(await page.getByText(NOTICE).isVisible(), `${p.hash}: the storage is blocked and the page does not say so`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `${p.hash}: ${over} px wider than the screen with the storage blocked`);
  }
  await accessible(page, "a page with the storage blocked");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-blocked.png` });
}

/** Does `work` on each of `all`, a few at a time so the machine is not the one that is late. Each runs to its end, whatever happens to the others. */
async function beside(all, work) {
  const runs = [];
  const left = [...all];
  const worker = async () => {
    for (let one = left.shift(); one; one = left.shift()) runs.push(...await Promise.allSettled([work(one)]));
  };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism() - 2)) }, worker));
  return runs;
}

async function fullWalk(browser, base) {
  let summary;
  const commit = await version(base);
  await licences(base);
  // Each walk has a page with its own storage, so none sees the marks of another and they run side by side.
  const walks = [
    // The index is the longest walk, so its stages are dealt out.
    ...[0, 1, 2, 3, 4].map((part) => ["desktop", (page, stages) => index(page, base, stages.filter((_, i) => i % 5 === part))]),
    ...Object.keys(SCREENS).map((screen) => [screen, (page, stages) => news(page, base, stages)]),
    ["desktop", (page, stages) => middle(page, base, stages)],
    ["desktop", (page, stages) => menuTitles(page, base, stages)],
    ...Object.entries({ desktop, phone }).flatMap(([screen, first]) => [
      [screen, async (page, stages) => {
        const emptyStages = await everyPage(page, base, screen, stages);
        await first(page, base, stages);
        summary = `${PAGES.length} pages and ${stages.length} stages (${emptyStages} still empty) at ${Object.keys(SCREENS).length} widths, ${base} built from ${commit}`;
      }],
      [screen, async (page, stages) => {
        await cards(page, base, stages);
        await study(page, base, stages);
        await goesOn(page, base, stages);
      }],
      [screen, async (page, stages) => {
        await terms(page, base, stages);
        await library(page, base, stages);
        await keeps(page, base, stages);
        await blockedStorage(page, base, stages);
      }],
    ]),
  ];
  const runs = await beside(walks, async ([screen, walk]) => {
    const page = await open(browser, base, screen);
    try {
      await walk(page, await openStages(page, base));
    } finally {
      await page.context().close();
    }
  });
  for (const r of runs) if (r.status === "rejected") fail(r.reason instanceof Error ? r.reason.message : String(r.reason));
  return summary;
}

/** One screen after the other, as one visitor. The counter can end it at any point, whatever the page waits for. */
async function lightWalk(browser, base) {
  const count = counter(base, fail);
  const walk = async () => {
    const commit = await version(base, count.get);
    let addresses;
    for (const screen of Object.keys(SCREENS)) {
      const page = await open(browser, base, screen, count.watch);
      addresses = await light(page, base, screen, { check, h1, load, checkHeaders, menuStages });
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/light-${screen}.png` });
      await page.context().close();
    }
    return `the light walk: ${addresses} addresses at ${Object.keys(SCREENS).length} widths, ${base} built from ${commit}`;
  };
  const summary = await Promise.race([walk(), count.ended]).catch((e) => {
    if (e instanceof Blocked) throw e;
    fail(e instanceof Error ? e.message : String(e));
  });
  console.log(`smoke: the light walk made ${count.made()} requests, without the browser's own for the icon`);
  return summary;
}

let server, browser, summary, blocked;
try {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  let base = given();
  const lightly = isLight(base, process.env.SMOKE_WALK);
  if (lightly) held = [];
  // With no route to stop a request to another host, no other host has an address.
  browser = await start(lightly ? [`--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE ${base ? new URL(base).hostname : "127.0.0.1"}`] : []);
  if (!base) {
    // Port 0: the system picks a free one, so two gates can run at once. mpa: a file that is not there is a 404, as in
    // nginx; the default answers it with the site's own page.
    server = await preview({ appType: "mpa", logLevel: "error", preview: { host: "127.0.0.1", port: port(), strictPort: true, headers: HEADERS } });
    base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  }
  summary = await (lightly ? lightWalk : fullWalk)(browser, base);
} catch (e) {
  if (e instanceof Blocked) blocked = e.message;
  else fail(e instanceof Error ? e.message : String(e));
} finally {
  await browser?.close();
  await server?.close();
}
if (blocked) {
  console.error(`smoke: ${blocked}`);
  process.exit(2);
}
for (const msg of held ?? []) console.error(`smoke: FAIL ${msg}`);
if (failures === 0) console.log(`smoke: ok, ${summary}`);
process.exit(failures === 0 ? 0 : 1);
