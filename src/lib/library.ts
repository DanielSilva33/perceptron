// The library: every curated item with its stage, and the filters, as the address keeps them.
import type { ContentItem, Id, Stage } from "@/content";
import { ITEM_TYPES, LANGUAGES, LEVELS } from "@/content/types";

export const FILTERS = ["stage", "type", "language", "level", "done"] as const;
export type Filter = (typeof FILTERS)[number];
/** What each filter asks for; "" is everything. */
export type Filters = Readonly<Record<Filter, string>>;
export const NO_FILTERS: Filters = { stage: "", type: "", language: "", level: "", done: "" };

export interface Entry {
  stage: Stage;
  item: ContentItem;
}

/** In the order of the roadmap, and in a stage the essential first, as its page has them. */
export const entries = (stages: readonly Stage[]): Entry[] =>
  stages.flatMap((stage) => [...stage.items.filter((i) => i.essential), ...stage.items.filter((i) => !i.essential)].map((item) => ({ stage, item })));

export const DONE = ["no", "yes"] as const;
export const choices = (stages: readonly Stage[]): Record<Filter, readonly string[]> => ({
  stage: stages.map((s) => s.id), type: ITEM_TYPES, language: LANGUAGES, level: LEVELS, done: DONE,
});

/** The filters in an address. A value that no filter has is no filter: the page never hides items without saying why. */
export function readFilters(query: URLSearchParams, stages: readonly Stage[]): Filters {
  const known = choices(stages);
  const read = (f: Filter) => known[f].find((v) => v === query.get(f)) ?? "";
  return { stage: read("stage"), type: read("type"), language: read("language"), level: read("level"), done: read("done") };
}

export function filter(all: readonly Entry[], filters: Filters, done: readonly Id[]): Entry[] {
  return all.filter(({ stage, item }) => {
    const has: Filters = { stage: stage.id, type: item.type, language: item.language, level: item.level, done: done.includes(item.id) ? "yes" : "no" };
    return FILTERS.every((f) => filters[f] === "" || filters[f] === has[f]);
  });
}

/** The filters that would show something if he took only that one off, and how much. */
export const wayOut = (all: readonly Entry[], filters: Filters, done: readonly Id[]): { off: Filter; count: number }[] =>
  FILTERS.filter((f) => filters[f] !== "")
    .map((off) => ({ off, count: filter(all, { ...filters, [off]: "" }, done).length }))
    .filter(({ count }) => count > 0);
