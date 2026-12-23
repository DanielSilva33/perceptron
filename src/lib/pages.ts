// A long list in pages: which part of it shows, as the address keeps it.

/** How many entries a page may have. */
export const SIZES = [10, 25, 50, 100] as const;
const SIZE = 25;

export interface Paging {
  /** From 1. */
  page: number;
  pages: number;
  size: number;
  /** The entries of this page, as `slice` takes them. */
  from: number;
  to: number;
  total: number;
}

/**
 * The page an address asks for. With none in it, the page of the entry at the place `at` of the list, or the first. A
 * number past the end is the last page, and what is no page or no size counts as not there: he always sees entries.
 */
export function readPaging(query: URLSearchParams, total: number, at = -1): Paging {
  const size = SIZES.find((s) => String(s) === query.get("size")) ?? SIZE;
  const pages = Math.max(1, Math.ceil(total / size));
  const asked = query.get("page") ?? "";
  const page = Math.min(pages, /^[1-9]\d*$/.test(asked) ? Number(asked) : Math.floor(Math.max(at, 0) / size) + 1);
  const from = (page - 1) * size;
  return { page, pages, size, from, to: Math.min(from + size, total), total };
}

/** What the address says for a page he chose. The first one too: at the address of a term, no page means the term's. */
export const pagingQuery = (page: number, size: number) => ({ page: String(page), size: size === SIZE ? "" : String(size) });

/** The numbers to show, null where some are left out: at most seven places, so the row does not jump as he goes. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pages <= 7) return run(1, pages);
  if (page <= 4) return [...run(1, 5), null, pages];
  if (page >= pages - 3) return [1, null, ...run(pages - 4, pages)];
  return [1, null, ...run(page - 1, page + 1), null, pages];
}
