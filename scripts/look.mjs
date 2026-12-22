// What "one pattern" means, measured in the browser: every control on a page has the same size, corner and spacing, and so
// has every card. Runs in the page, so it uses nothing from outside itself.
export const CONTROLS = '[data-slot="button"], .control';
export const CARDS = ".card";

/** One line for each part that differs from the first of its kind. */
export const oddOnes = (page) => page.evaluate(([controls, cards]) => {
  const odd = [];
  const same = (selector, props) => {
    let first;
    for (const e of document.querySelectorAll(selector)) {
      if (!e.checkVisibility()) continue;
      const style = globalThis.getComputedStyle(e);
      const look = props(e).map((p) => `${p} ${style.getPropertyValue(p)}`).join(", ");
      first ??= look;
      if (look !== first) odd.push(`"${e.textContent.slice(0, 40)}" (${e.className}) has ${look}; the others ${first}`);
    }
  };
  const all = ["border-radius", "border-top-width", "padding-top", "padding-left"];
  // A text area is as tall as he makes it, and a choice has its arrow on the right.
  same(controls, () => all);
  same(`:is(${controls}):not(textarea)`, () => ["min-height"]);
  same(cards, () => [...all, "padding-right", "padding-bottom"]);
  return odd;
}, [CONTROLS, CARDS]);
