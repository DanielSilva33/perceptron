// The automated accessibility check: axe-core, run in the page as it is now. It is a dev dependency, read from node_modules
// by the smoke test, and the site never ships it.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

/** One line for each finding of axe on what the page shows, of any weight: its rule and the first places it is at. */
export async function barriers(page) {
  // As a string through the debugger: the CSP of the site refuses a script tag, and it must stay as it is.
  if (!(await page.evaluate(() => "axe" in globalThis))) await page.evaluate(AXE);
  const { ran, found } = await page.evaluate(async () => {
    // Without the preload axe asks for no file again, which the CSP would refuse.
    const { passes, violations } = await globalThis.axe.run(document, { preload: false });
    return {
      ran: passes.length + violations.length,
      found: violations.map((v) => `${v.impact} ${v.id} (${v.help}) at ${v.nodes.length}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`),
    };
  });
  // A check that looked at nothing is not a pass.
  if (ran < 10) found.push(`axe ran only ${ran} rules`);
  return found;
}
