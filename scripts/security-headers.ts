import { readFileSync } from "node:fs";

/** The headers nginx sends, by name, from docker/security-headers.conf. A line it cannot read is an error, not a header less. */
export function securityHeaders(): Record<string, string> {
  const lines = readFileSync(new URL("../docker/security-headers.conf", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.trim().startsWith("#"));
  return Object.fromEntries(lines.map((line) => {
    const m = /^add_header (\S+) "(.*)" always;$/.exec(line);
    if (!m) throw new Error(`docker/security-headers.conf: not \`add_header Name "value" always;\`: ${line}`);
    return [m[1], m[2]];
  }));
}
