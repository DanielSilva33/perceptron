// The browser of the gate. Playwright is not a dependency: ULTRON_PLAYWRIGHT points at an install, and PERCEPTRON_CHROME
// at a Chrome or Chromium to drive in place of the one installed.
import { createRequire } from "node:module";

function loadChromium() {
  const from = process.env.ULTRON_PLAYWRIGHT || "playwright";
  try {
    return createRequire(import.meta.url)(from).chromium;
  } catch {
    throw new Error(`no Playwright at "${from}": set ULTRON_PLAYWRIGHT to an installed playwright package`);
  }
}

export function launch(args = []) {
  const chrome = process.env.PERCEPTRON_CHROME;
  return loadChromium().launch({ args, ...(chrome ? { executablePath: chrome } : { channel: "chrome" }) });
}
