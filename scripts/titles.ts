// The titles a page shows, and whether one is ours. links.mjs uses it.
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };

const read = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (all, hex?: string, dec?: string, name?: string) =>
      hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : (NAMED[name ?? ""] ?? all))
    .replace(/\s+/g, " ")
    .trim();

/** The title of the tab, the one for whoever shares the page, and the headings: a site may have ours in only one. */
export function titlesOf(html: string): string[] {
  const shared = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .filter(([tag]) => /\b(?:property|name)=["']?(?:og:title|twitter:title|citation_title)\b/i.test(tag))
    .map(([tag]) => /\bcontent=(?:"([^"]*)"|'([^']*)')/i.exec(tag))
    .map((m) => m?.[1] ?? m?.[2] ?? "");
  const inTags = [...html.matchAll(/<(title|h1|h2)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => m[2] ?? "");
  return [...inTags, ...shared].map(read).filter((t) => t !== "");
}

const words = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** The words of our title that no title of the page has, all from one title. Empty: the page shows ours. */
export function missingWords(ours: string, shown: readonly string[]): string[] {
  const left = shown.map((title) => {
    const has = new Set(words(title));
    return words(ours).filter((w) => !has.has(w));
  });
  return left.sort((a, b) => a.length - b.length)[0] ?? words(ours);
}
