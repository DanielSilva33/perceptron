// What the smoke knows about the host of the site under test: which walk it can take, and when it has had enough.

/** The most requests a light walk makes, of both screens together. */
export const MOST = 60;

/** Whether an address is this machine. Any other gets the light walk. */
export const isHere = (url: string) => /^(localhost|.+\.localhost|127(\.\d+){3}|0\.0\.0\.0|\[::1?\])$/.test(new URL(url).hostname);

/** Whether to take the light walk: always away from this machine, and here when SMOKE_WALK asks. No address: the local build. */
export function isLight(url: string | null, walk: string | undefined): boolean {
  if (walk && walk !== "light") throw new Error(`SMOKE_WALK is "${walk}", and it can only be "light"`);
  return walk === "light" || (url !== null && !isHere(url));
}

/** Why an answer is a security checkpoint and not the site's own, or null. A plain 403 is a fault of the site. */
export function blockedBy(status: number, header: (name: string) => string | null | undefined): string | null {
  if (status !== 403 && status !== 429) return null;
  const name = ["x-vercel-mitigated", "retry-after"].find((n) => header(n) != null);
  return name ? `${status} with ${name}: ${header(name)}` : null;
}
