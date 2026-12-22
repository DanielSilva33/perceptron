// Smoke: the built site in a real Chrome, at desktop and phone width. Every address, and every stage the menu lists,
// shows its page with no console error, no missing or refused file, no request to another host and nothing wider than
// the screen; the keyboard reaches the content and the phone menu opens and closes. The last stage opened is saved, and with
// the storage blocked every page still opens and says so. New stages need no change here.
//
//   ULTRON_PLAYWRIGHT=<path to playwright> node scripts/smoke.mjs     serves dist/
//   PORT=<port>                                                       serves it there; default: a free port
//   PERCEPTRON_CHROME=<path to a Chrome or Chromium>                  drives that one; default: the Chrome installed
//   SMOKE_URL=http://127.0.0.1:7740/ ...                              checks a running container instead
//   SHOT_DIR=<dir>                                                    also saves screenshots
//
// Playwright is not a dependency: ULTRON_PLAYWRIGHT points at an install.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { preview } from "vite";

const SHOTS = process.env.SHOT_DIR;
const HEADERS = Object.fromEntries(
  [...readFileSync(new URL("../docker/security-headers.conf", import.meta.url), "utf8").matchAll(/^add_header (\S+) "(.*)" always;$/gm)].map((m) => [m[1], m[2]]),
);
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
const fail = (msg) => {
  failures++;
  console.error(`smoke: FAIL ${msg}`);
};
const check = (ok, msg) => ok || fail(msg);

function port() {
  const p = Number(process.env.PORT || 0);
  if (!Number.isInteger(p) || p < 0 || p > 65535) throw new Error(`PORT is "${process.env.PORT}", not a port`);
  return p;
}

function loadChromium() {
  const from = process.env.ULTRON_PLAYWRIGHT || "playwright";
  try {
    return createRequire(import.meta.url)(from).chromium;
  } catch {
    throw new Error(`no Playwright at "${from}": set ULTRON_PLAYWRIGHT to an installed playwright package`);
  }
}

/** A page of its own context that reports everything that must not happen. */
async function open(browser, base, screen) {
  const ctx = await browser.newContext({ ...SCREENS[screen], reducedMotion: "reduce" });
  const home = new URL(base).host;
  // Nothing leaves the machine, not even a request that is about to fail the run.
  await ctx.route((url) => url.host !== home, (r) => {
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
  await page.goto(url, { waitUntil: "networkidle" });
}

/** The stages, from the menu: a link's first span is the title its page must show. */
async function menuStages(page, base) {
  await load(page, base);
  await h1(page, "Trilha");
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
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${screen}-${p.name}.png` });
  }
  return emptyStages;
}

const focusIsOn = (page, selector) => page.evaluate((s) => document.activeElement?.matches(s) ?? false, selector);

async function desktop(page, base, stages) {
  const res = await page.goto(base);
  const got = await res.allHeaders();
  check(Object.keys(HEADERS).length >= 6, "docker/security-headers.conf lost a header, or this test cannot read it");
  for (const [name, value] of Object.entries(HEADERS)) check(got[name.toLowerCase()] === value, `header ${name} is ${got[name.toLowerCase()]}`);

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

const NOTICE = "Seu progresso não está sendo salvo";

/** The last stage opened is still known after a full load, and nobody is told of a problem there is not. */
async function saves(page, base, stages) {
  const last = stages.at(-1);
  if (last) await load(page, base + last.hash);
  await load(page, base);
  const saved = await page.evaluate(() => JSON.parse(globalThis.localStorage.getItem("perceptron.progress") ?? "null"));
  check((saved?.last ?? null) === (last?.hash ?? null), `the last place saved is ${saved?.last}, not ${last?.hash}`);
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
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${page.viewportSize().width}-blocked.png` });
}

let server, browser, summary;
try {
  const chromium = loadChromium();
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  let base = process.env.SMOKE_URL;
  if (!base) {
    // Port 0: the system picks a free one, so two gates can run at once. mpa: a file that is not there is a 404, as in
    // nginx; the default answers it with the site's own page.
    server = await preview({ appType: "mpa", logLevel: "error", preview: { host: "127.0.0.1", port: port(), strictPort: true, headers: HEADERS } });
    base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  }
  const chrome = process.env.PERCEPTRON_CHROME;
  browser = await chromium.launch(chrome ? { executablePath: chrome } : { channel: "chrome" });
  for (const [screen, walk] of Object.entries({ desktop, phone })) {
    const page = await open(browser, base, screen);
    const stages = await menuStages(page, base);
    const emptyStages = await everyPage(page, base, screen, stages);
    await walk(page, base, stages);
    await saves(page, base, stages);
    await blockedStorage(page, base, stages);
    await page.context().close();
    summary = `${PAGES.length} pages and ${stages.length} stages (${emptyStages} still empty) at ${Object.keys(SCREENS).length} widths, ${base}`;
  }
} catch (e) {
  fail(e instanceof Error ? e.message : String(e));
} finally {
  await browser?.close();
  await server?.close();
}
if (failures === 0) console.log(`smoke: ok, ${summary}`);
process.exit(failures === 0 ? 0 : 1);
