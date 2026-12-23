// The light walk against the local build, seen from the server: it asks for at most what it says, each file once for each
// load, and it stops at a checkpoint with one line, exit 2 and no second try.
//
//   ULTRON_PLAYWRIGHT=<path to playwright> node scripts/smoke-light.mjs     serves dist/
//   PORT, PERCEPTRON_CHROME, SHOT_DIR                                       as in smoke.mjs
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import { MOST } from "./host.ts";
import { securityHeaders } from "./security-headers.ts";

let failures = 0;
const check = (ok, msg) => {
  if (ok) return;
  failures++;
  console.error(`smoke-light: FAIL ${msg}`);
};

let asked = [];
/** What the host answers in place of the site, or nothing: given the number of the request, from 1, and its path. */
let instead = () => null;
const host = {
  name: "host",
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      asked.push(req.url);
      const answer = instead(asked.length, req.url);
      if (!answer) return next();
      res.writeHead(answer.status, { "content-type": "text/html", ...answer.headers });
      res.end("<!doctype html><title>Checkpoint</title>");
    });
  },
};

/** One run of the smoke, as from the command line. */
function smoke(base, answer) {
  asked = [];
  instead = answer;
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [fileURLToPath(new URL("smoke.mjs", import.meta.url))], { env: { ...process.env, SMOKE_URL: base, SMOKE_WALK: "light" } });
    let said = "";
    for (const out of [child.stdout, child.stderr]) out.on("data", (d) => { said += d; });
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, said: said.trim() }));
  });
}

let server;
try {
  server = await preview({ appType: "mpa", logLevel: "error", plugins: [host], preview: { host: "127.0.0.1", port: Number(process.env.PORT || 0), strictPort: true, headers: securityHeaders() } });
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`;

  const right = await smoke(base, () => null);
  console.log(right.said);
  check(right.code === 0, `the light walk of the local build exits ${right.code}`);
  const made = Number(/made (\d+) requests/.exec(right.said)?.[1]);
  // The icon is the browser's own request, and Playwright does not report it.
  const icons = asked.filter((path) => path === "/favicon.svg").length;
  check(asked.length > 0 && asked.length <= MOST, `the server got ${asked.length} requests, and ${MOST} is the most`);
  check(asked.length - icons === made, `the walk says it made ${made} requests, and the server got ${asked.length}, ${icons} of them for the icon`);
  // Two screens, each with one load and one reload.
  for (const path of new Set(asked)) {
    const times = asked.filter((p) => p === path).length;
    const most = path === "/version.json" ? 1 : 4;
    check(times <= most, `${path} was asked for ${times} times, and ${most} is the most`);
  }

  for (const [why, status, headers, from] of [
    ["the first answer", 429, { "retry-after": "60" }, 1],
    ["the page", 403, { "x-vercel-mitigated": "challenge" }, 2],
    ["a file of the page", 403, { "x-vercel-mitigated": "challenge" }, 3],
  ]) {
    const got = await smoke(base, (n) => (n >= from ? { status, headers } : null));
    check(got.code === 2, `${why} is a checkpoint and the smoke exits ${got.code}`);
    check(/^smoke: the host blocked the test .*$/.test(got.said), `${why} is a checkpoint and the smoke says: ${got.said}`);
    check(asked.length >= from && new Set(asked).size === asked.length, `${why} is a checkpoint and the smoke tried again: ${asked.join(" ")}`);
  }

  // The site's own fault: a failure, not a checkpoint.
  const refused = await smoke(base, (_, path) => (path === "/version.json" ? { status: 403 } : null));
  check(refused.code === 1 && refused.said.includes("smoke: FAIL"), `a plain 403 exits ${refused.code} and says: ${refused.said}`);
} catch (e) {
  check(false, e instanceof Error ? e.message : String(e));
} finally {
  await server?.close();
}
if (failures === 0) console.log("smoke-light: ok, the server got no more requests than the walk may make, and a checkpoint ends it at once");
process.exit(failures === 0 ? 0 : 1);
