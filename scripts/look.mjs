// What "one pattern" means, measured in the browser: every control on a page has the same size, corner and spacing, and so
// have every card and every pill. Runs in the page, so it uses nothing from outside itself.
export const CONTROLS = '[data-slot="button"], .control';
export const CARDS = ".card";
export const PILLS = ".pill";

// The first look of each kind, kept from one address to the next: a page may have only one pill, and it must be as the others.
const seen = new WeakMap();

/** One line for each part that differs from the first of its kind in this browser page, on any address it was at. */
export async function oddOnes(page) {
  const { odd, firsts } = await page.evaluate(measure, [CONTROLS, CARDS, PILLS, seen.get(page) ?? {}]);
  seen.set(page, firsts);
  return odd;
}

function measure([controls, cards, pills, firsts]) {
  const odd = [];
  const same = (selector, props) => {
    for (const e of document.querySelectorAll(selector)) {
      if (!e.checkVisibility()) continue;
      const style = globalThis.getComputedStyle(e);
      const look = props(e).map((p) => `${p} ${style.getPropertyValue(p)}`).join(", ");
      const first = (firsts[selector] ??= look);
      if (look !== first) odd.push(`"${e.textContent.slice(0, 40)}" (${e.className}) has ${look}; the others ${first}`);
    }
  };
  const all = ["border-radius", "border-top-width", "padding-top", "padding-left"];
  // A text area is as tall as he makes it, and a choice has its arrow on the right.
  same(controls, () => all);
  same(`:is(${controls}):not(textarea)`, () => ["min-height"]);
  same(cards, () => [...all, "padding-right", "padding-bottom"]);
  same(pills, () => [...all, "padding-right", "padding-bottom", "height"]);
  return { odd, firsts };
}
