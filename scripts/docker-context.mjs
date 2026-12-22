// Lays out in <dir> what the build stage of the Dockerfile gets: the paths it copies, minus what .dockerignore keeps
// out. scripts/check.sh builds there and compares, so a build input the Dockerfile forgets fails the gate.
//
//   node scripts/docker-context.mjs <dir>
//
// It knows `COPY [--flag] <path>... <dest>`, one line each. Any other way to bring a file in fails here or in the build.
import { cpSync, existsSync, readFileSync, statSync } from "node:fs";
import { basename, join, matchesGlob } from "node:path";

const lines = (file) => readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

const rules = lines(".dockerignore").map((l) => ({ keep: l.startsWith("!"), glob: l.replace(/^!/, "").replace(/\/$/, "") }));
/** As Docker reads it: the last rule that matches the path, or a folder above it, decides. */
const sent = (path) => rules.reduce((keep, r) => (matchesGlob(path, r.glob) || matchesGlob(path, `${r.glob}/**`) ? r.keep : keep), true);

const box = process.argv[2];
let stage = 0;
let failures = 0;
for (const line of lines("Dockerfile")) {
  const [op, ...args] = line.split(/\s+/);
  if (op === "FROM") stage++;
  if (op !== "COPY" || args.some((a) => a.startsWith("--from="))) continue;
  const paths = args.filter((a) => !a.startsWith("--"));
  const dest = paths.pop();
  for (const path of paths) {
    if (!existsSync(path) || !sent(path)) {
      failures++;
      console.error(`docker-context: the Dockerfile copies ${path}, and ${existsSync(path) ? ".dockerignore keeps it out" : "it does not exist"}`);
    } else if (stage === 1) {
      // A folder gives its content; a file keeps its name when the destination is a folder.
      const into = statSync(path).isFile() && /(^\.|\/)$/.test(dest) ? join(dest, basename(path)) : dest;
      cpSync(path, join(box, into), { recursive: true, filter: sent });
    }
  }
}
process.exit(failures === 0 ? 0 : 1);
