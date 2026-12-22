// Smoke: the built site in a real Chrome, at desktop and phone width. Every address shows its page with no console
// error, no refused resource, no request to another host and nothing wider than the screen; the keyboard reaches
// the content and the phone menu opens and closes.
//
//   ULTRON_PLAYWRIGHT=<path to playwright> node scripts/smoke.mjs     serves dist/ on a free port
//   SMOKE_URL=http://127.0.0.1:7740/ ...                              checks a running container instead
//   SHOT_DIR=<dir>                                                    also saves screenshots
//
// Playwright is not a dependency: ULTRON_PLAYWRIGHT points at an install. It drives the Chrome of this machine.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { preview } from "vite";

const SHOTS = process.env.SHOT_DIR;
const HEADERS = Object.fromEntries(
  [...readFileSync(new URL("../docker/security-headers.conf", import.meta.url), "utf8").matchAll(/^add_header (\S+) "(.*)" always;$/gm)].map((m) => [m[1], m[2]]),
);
const PAGES = [
  { hash: "#/", name: "roadmap", h1: "Trilha", empty: "A trilha ainda está vazia" },
  { hash: "#/library", name: "library", h1: "Biblioteca", empty: "A biblioteca ainda está vazia" },
  { hash: "#/glossary", name: "glossary", h1: "Glossário", empty: "Nenhum termo ainda" },
  { hash: "#/stages/nope", name: "stage", h1: "Etapa não encontrada", empty: "Não existe etapa neste endereço" },
  { hash: "#/nope", name: "not-found", h1: "Página não encontrada", empty: "Nenhuma página neste endereço" },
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
  page.setDefaultTimeout(10_000);
  return page;
}

async function everyPage(page, base, screen) {
  for (const p of PAGES) {
    // A full load, as from a bookmark; the clicks below are the other way in.
    await page.goto("about:blank");
    await page.goto(base + p.hash);
    await page.getByRole("heading", { level: 1, name: p.h1, exact: true }).waitFor();
    await page.getByRole("heading", { level: 2, name: p.empty, exact: true }).waitFor();
    check((await page.title()) === `${p.h1} · Perceptron`, `${screen} ${p.hash}: the tab says "${await page.title()}"`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `${screen} ${p.hash}: ${over} px wider than the screen`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${screen}-${p.name}.png` });
  }
}

const h1 = (page, name) => page.getByRole("heading", { level: 1, name, exact: true }).waitFor();
const focusIsOn = (page, selector) => page.evaluate((s) => document.activeElement?.matches(s) ?? false, selector);

async function desktop(page, base) {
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
    await nav.getByRole("link", { name }).click();
    await h1(page, name);
    check((await nav.locator('[aria-current="page"]').textContent()) === name, `the menu does not mark ${name} as the open page`);
  }
  check(await page.getByText("Nenhuma etapa ainda.").isVisible(), "the menu does not say there are no stages yet");
  const font = await page.evaluate(() => document.fonts.load("500 13px 'IBM Plex Mono'").then((f) => f.length));
  check(font === 1, "the mono font did not load");
}

async function phone(page, base) {
  await page.goto(base);
  await h1(page, "Trilha");
  const body = page.locator("#side-body");
  check(!(await body.isVisible()), "the phone menu is open before anyone opens it");
  await page.getByRole("button", { name: "Menu" }).tap();
  check(await body.isVisible(), "the phone menu does not open");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/phone-menu.png` });
  await page.keyboard.press("Escape");
  check(!(await body.isVisible()), "Escape leaves the phone menu open");
  check(await focusIsOn(page, ".side-toggle"), "closing the phone menu loses the focus");
  await page.getByRole("button", { name: "Menu" }).tap();
  await body.getByRole("link", { name: "Glossário" }).tap();
  await h1(page, "Glossário");
  check(!(await body.isVisible()), "the phone menu stays open after a navigation");
}

let server, browser;
try {
  const chromium = loadChromium();
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  let base = process.env.SMOKE_URL;
  if (!base) {
    // Port 0: the system picks a free one, so two gates can run at once.
    server = await preview({ logLevel: "error", preview: { host: "127.0.0.1", port: 0, strictPort: true, headers: HEADERS } });
    base = `http://127.0.0.1:${server.httpServer.address().port}/`;
  }
  browser = await chromium.launch({ channel: "chrome" });
  for (const [screen, walk] of Object.entries({ desktop, phone })) {
    const page = await open(browser, base, screen);
    await everyPage(page, base, screen);
    await walk(page, base);
    await page.context().close();
  }
} catch (e) {
  fail(e instanceof Error ? e.message : String(e));
} finally {
  await browser?.close();
  await server?.close();
}
if (failures === 0) console.log(`smoke: ok, ${PAGES.length} pages at ${Object.keys(SCREENS).length} widths`);
process.exit(failures === 0 ? 0 : 1);
