// From ultron/web, src/lib/router.ts; changed: this site's routes, a stage id is checked and not decoded.
import { useSyncExternalStore } from "react";

// Hash routing: any static server can serve the site, with no rewrite rules. The addresses are in English on
// purpose: they are saved with the progress, so they must not change with the language.

/** What a stage's page can open at, besides a lesson. */
export interface Part {
  kind: "item" | "exercise" | "question";
  id: string;
}

export type Route =
  | { name: "roadmap" }
  | { name: "stage"; id: string; lesson?: string; part?: Part }
  | { name: "library" }
  | { name: "glossary" }
  | { name: "not_found"; path: string };

const STAGE = /^\/stages\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/(?:(item|exercise|question):)?([a-z0-9]+(?:-[a-z0-9]+)*))?$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/") return { name: "roadmap" };
  if (path === "/library") return { name: "library" };
  if (path === "/glossary") return { name: "glossary" };
  const [, id, kind, at] = STAGE.exec(path) ?? [];
  if (!id) return { name: "not_found", path };
  if (!at) return { name: "stage", id };
  return kind ? { name: "stage", id, part: { kind: kind as Part["kind"], id: at } } : { name: "stage", id, lesson: at };
}

export const href = {
  roadmap: "#/",
  library: "#/library",
  glossary: "#/glossary",
  stage: (id: string) => `#/stages/${id}`,
  /** The page of the stage, at that lesson. */
  lesson: (stage: string, lesson: string) => `#/stages/${stage}/${lesson}`,
  /** The same, at another part of it. The kind is in it: an exercise may have the id of a lesson. */
  part: (stage: string, { kind, id }: Part) => `#/stages/${stage}/${kind}:${id}`,
};

function subscribe(cb: () => void): () => void {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, () => window.location.hash));
}
