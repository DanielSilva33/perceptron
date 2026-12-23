// The light walk of the smoke, for a site on the internet: what one visitor does, on a desktop and then on a phone. Each
// screen loads the site once, moves only inside the page, and loads it again once to find its mark. scripts/smoke.mjs runs it.
import { blockedBy, MOST } from "./host.ts";

/** The host took the test for an attack: nothing was learned about the site. */
export class Blocked extends Error {}

/** Counts every request, and ends the walk at a checkpoint or at one request too many. `ended` only ever rejects. */
export function counter(base, fail) {
  const { host } = new URL(base);
  let requests = 0;
  let end;
  const ended = new Promise((_, reject) => { end = reject; });
  ended.catch(() => {});
  const asks = () => {
    if (++requests > MOST) end(new Error(`the light walk made more than ${MOST} requests`));
  };
  const answers = (status, header) => {
    const why = blockedBy(status, header);
    if (why) end(new Blocked(`the host blocked the test at request ${requests} (${why}), so the site was not judged`));
    return why;
  };
  return {
    ended,
    made: () => requests,
    /** A request from here. A redirect is not followed: it would be one more, not counted. */
    async get(url, options) {
      asks();
      const res = await fetch(url, { ...options, redirect: "manual" });
      if (answers(res.status, (name) => res.headers.get(name))) await ended;
      return res;
    },
    /** The requests of a browser context. No route: with one, Playwright turns the browser's cache off. */
    watch(ctx) {
      ctx.on("request", (r) => {
        const url = new URL(r.url());
        if (!/^https?:$/.test(url.protocol)) return;
        asks();
        if (url.host !== host) fail(`request to another host: ${url}`);
      });
      ctx.on("response", (r) => answers(r.status(), (name) => r.headers()[name]));
    },
  };
}

/** One screen, from the first load to the reload. Returns how many addresses the menu has. */
export async function light(page, base, screen, { check, h1, load, checkHeaders, menuStages }) {
  const small = screen === "phone";
  const press = (what) => (small ? what.tap() : what.click());
  const fits = async (where) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `${screen} ${where}: ${over} px wider than the screen`);
  };
  const go = async ({ hash, h1: title }) => {
    if (small) await press(page.getByRole("button", { name: "Menu", exact: true }));
    await press(page.locator(`#side-body a[href="${hash}"]`));
    await h1(page, title);
    check((await page.title()) === `${title} · Perceptron`, `${screen} ${hash}: the tab says "${await page.title()}"`);
    await fits(hash);
  };

  await checkHeaders(await load(page, base));
  await h1(page, "Trilha");
  const stages = await menuStages(page);
  check(stages.length > 0, `${screen}: the menu lists no stage`);
  const glossary = { hash: "#/glossary", h1: "Glossário" };
  const all = [{ hash: "#/library", h1: "Biblioteca" }, glossary, { hash: "#/", h1: "Trilha" }, ...stages];
  // An address the menu gains is walked too, or this fails.
  const links = await page.locator("#side-body a").evaluateAll((every) => every.map((a) => a.getAttribute("href")));
  check(links.toSorted().join() === all.map((p) => p.hash).toSorted().join(), `${screen}: the menu has ${links.join(", ")}, which are not the addresses this walk knows`);
  let written;
  for (const p of all) {
    await go(p);
    if (!written && (await page.locator(".lesson").count()) > 0) written = p;
  }

  // The next page of the glossary, then a search for a term that was not on the first one.
  await go(glossary);
  const terms = page.locator(".glossary .term dt");
  const first = await terms.allTextContents();
  await press(page.getByRole("navigation", { name: "Páginas" }).getByRole("button", { name: "Próxima", exact: true }));
  await page.waitForFunction((was) => document.querySelector(".glossary .term dt")?.textContent !== was, first[0])
    .catch(() => { throw new Error(`${screen}: the next page of the glossary shows the same terms`); });
  const next = await terms.allTextContents();
  check(next.length > 0 && next.every((t) => !first.includes(t)), `${screen}: the next page of the glossary repeats terms of the first`);
  await fits("the next page of the glossary");
  await page.getByRole("searchbox").fill(next[0]);
  await page.waitForFunction(([was, found]) => {
    const shown = [...document.querySelectorAll(".glossary .term dt")].map((e) => e.textContent);
    return shown.includes(found) && !shown.includes(was);
  }, [first[0], next[0]]).catch(() => check(false, `${screen}: a search for "${next[0]}" does not find it alone`));
  await fits("a search in the glossary");

  if (!written) throw new Error(`${screen}: no stage has a lesson`);
  await go(written);
  const lesson = page.locator(".lesson").last();
  // A phone has no index: it is only where it fits beside the text.
  if (!small) {
    const id = await lesson.getAttribute("id");
    await press(page.getByRole("navigation", { name: "Nesta etapa" }).locator(`a[href="${written.hash}/${id.replace(/^lesson-/, "")}"]`));
    await page.waitForFunction((at) => document.activeElement?.id === at, id)
      .catch(() => check(false, `${written.hash}: the index does not open the lesson ${id}`));
    const top = await lesson.evaluate((e) => e.getBoundingClientRect().top);
    check(top >= 0 && top < page.viewportSize().height - 40, `${written.hash}: the lesson ${id} opens ${top} px from the top of the screen`);
  }
  const mark = lesson.getByRole("checkbox");
  await mark.check();
  await page.reload({ waitUntil: "networkidle" });
  await h1(page, written.h1);
  check(await mark.isChecked(), `${screen} ${written.hash}: the mark of a lesson is lost after a load`);
  return all.length;
}
