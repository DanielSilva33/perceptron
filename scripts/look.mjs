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

/** One line for each drawing on the page that cannot be read as it is: words out of it, over other words, or too small. */
export const badDrawings = (page) => page.evaluate(() => {
  const bad = [];
  for (const drawing of document.querySelectorAll(".drawing")) {
    const name = drawing.closest("figure")?.querySelector("figcaption")?.textContent ?? drawing.className;
    const box = drawing.getBoundingClientRect();
    // In a drawing made of SVG, a unit is not a pixel.
    const scale = drawing.viewBox ? box.width / drawing.viewBox.baseVal.width : 1;
    const words = [...drawing.querySelectorAll("text, th, td > span, .bars-title, .bars-name, .bars-value")].map((e) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      return { text: e.textContent, size: parseFloat(globalThis.getComputedStyle(e).fontSize) * scale, rect: range.getBoundingClientRect() };
    });
    if (words.length === 0) bad.push(`"${name}" has no words`);
    for (const e of drawing.querySelectorAll("th")) if (e.scrollWidth > e.clientWidth) bad.push(`"${name}": "${e.textContent}" is wider than its column`);
    for (const e of drawing.querySelectorAll(".network-value")) {
      if (e.getBoundingClientRect().width > e.parentElement.querySelector("circle").getBoundingClientRect().width - 6) bad.push(`"${name}": "${e.textContent}" does not fit in its circle`);
    }
    words.forEach(({ text, size, rect: a }, i) => {
      if (size < 11) bad.push(`"${name}": "${text}" is ${size.toFixed(1)} px`);
      if (a.left < box.left || a.right > box.right || a.top < box.top || a.bottom > box.bottom) bad.push(`"${name}": "${text}" sticks out`);
      for (const { text: other, rect: b } of words.slice(i + 1)) {
        // The box of a word has room above and below the letters, so a little of it may be shared.
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) bad.push(`"${name}": "${text}" is over "${other}"`);
      }
    });
  }
  return bad;
});
