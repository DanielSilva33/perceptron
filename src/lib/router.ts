// From ultron/web, src/lib/router.ts; changed: this site's routes, a stage id is checked and not decoded.
import { useEffect, useState, useSyncExternalStore } from "react";

// Hash routing: any static server can serve the site, with no rewrite rules. The addresses are in English on
// purpose: they are saved with the progress, so they must not change with the language.

/** What a stage's page can open at, besides a lesson. */
export interface Part {
  kind: "item" | "exercise" | "question";
  id: string;
}

/** The parts of a stage's page after its lessons, in its order. Each has an address, so the index can go to it. */
export const SECTIONS = ["items", "exercise", "questions", "note"] as const;
export type Section = (typeof SECTIONS)[number];

export type Route =
  | { name: "roadmap" }
  | { name: "stage"; id: string; lesson?: string; part?: Part; section?: Section }
  | { name: "library" }
  | { name: "glossary"; term?: string }
  | { name: "not_found"; path: string };

// Only these two pages take a query: `useQuery` reads it. It is not in the route, so a filter does not open a new page.
const LISTS = /^\/(library|glossary(?:\/([a-z0-9]+(?:-[a-z0-9]+)*))?)(?:\?.*)?$/;
const STAGE = /^\/stages\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/(?:(item|exercise|question|section):)?([a-z0-9]+(?:-[a-z0-9]+)*))?$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/") return { name: "roadmap" };
  const [, list, term] = LISTS.exec(path) ?? [];
  if (list === "library") return { name: "library" };
  if (list) return term ? { name: "glossary", term } : { name: "glossary" };
  const [, id, kind, at] = STAGE.exec(path) ?? [];
  if (!id) return { name: "not_found", path };
  if (!at) return { name: "stage", id };
  if (kind === "section") {
    const section = SECTIONS.find((s) => s === at);
    return section ? { name: "stage", id, section } : { name: "not_found", path };
  }
  return kind ? { name: "stage", id, part: { kind: kind as Part["kind"], id: at } } : { name: "stage", id, lesson: at };
}

export const href = {
  roadmap: "#/",
  library: "#/library",
  glossary: "#/glossary",
  /** The glossary, at that term. */
  term: (id: string) => `#/glossary/${id}`,
  stage: (id: string) => `#/stages/${id}`,
  /** The page of the stage, at that lesson. */
  lesson: (stage: string, lesson: string) => `#/stages/${stage}/${lesson}`,
  /** The same, at another part of it. The kind is in it: an exercise may have the id of a lesson. */
  part: (stage: string, { kind, id }: Part) => `#/stages/${stage}/${kind}:${id}`,
  /** The same, at one thing he marks. */
  step: (stage: string, { kind, id }: { kind: "lesson" | Part["kind"]; id: string }): string => kind === "lesson" ? href.lesson(stage, id) : href.part(stage, { kind, id }),
  /** The same, at the title of one of its parts. */
  section: (stage: string, section: Section) => `#/stages/${stage}/section:${section}`,
};

function subscribe(cb: () => void): () => void {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

/** From the first `?` on: one more is part of a value. */
const queryOf = (hash: string) => new URLSearchParams(hash.includes("?") ? hash.slice(hash.indexOf("?")) : "");

/** What comes after the `?` in the address. */
export const useQuery = () => queryOf(useSyncExternalStore(subscribe, () => window.location.hash));

/**
 * Puts these values in the address of the page he is on; an empty one goes out of it. It takes the place of the address
 * in the history, so the way back is to the page before, not to each letter of a search.
 */
export function setQuery(values: Readonly<Record<string, string>>): void {
  const [path = ""] = window.location.hash.split("?");
  const query = queryOf(window.location.hash);
  for (const [key, value] of Object.entries(values)) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
  window.history.replaceState(window.history.state, "", query.size > 0 ? `${path}?${query}` : path);
  // The browser says nothing of a replaced address.
  window.dispatchEvent(new Event("hashchange"));
}

/**
 * A number that changes when he goes to the page he is already on: the same link again, or one that differs only in the
 * query. The route is the same, so nothing else tells the page. The browser fires `popstate` for that, even when the
 * address does not change at all, and does not for what `setQuery` writes.
 */
export function useSamePageVisits(): number {
  const [visits, setVisits] = useState(0);
  const at = JSON.stringify(useRoute());
  useEffect(() => {
    const visit = () => {
      if (JSON.stringify(parseRoute(window.location.hash)) === at) setVisits((n) => n + 1);
    };
    window.addEventListener("popstate", visit);
    return () => window.removeEventListener("popstate", visit);
  }, [at]);
  return visits;
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, () => window.location.hash));
}
