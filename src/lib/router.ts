// From ultron/web, src/lib/router.ts; changed: this site's routes, a stage id is checked and not decoded.
import { useSyncExternalStore } from "react";

// Hash routing: any static server can serve the site, with no rewrite rules. The addresses are in English on
// purpose: they are saved with the progress, so they must not change with the language.

export type Route =
  | { name: "roadmap" }
  | { name: "stage"; id: string; lesson?: string }
  | { name: "library" }
  | { name: "glossary" }
  | { name: "not_found"; path: string };

const STAGE = /^\/stages\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/([a-z0-9]+(?:-[a-z0-9]+)*))?$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/") return { name: "roadmap" };
  if (path === "/library") return { name: "library" };
  if (path === "/glossary") return { name: "glossary" };
  const [, id, lesson] = STAGE.exec(path) ?? [];
  if (!id) return { name: "not_found", path };
  return lesson ? { name: "stage", id, lesson } : { name: "stage", id };
}

export const href = {
  roadmap: "#/",
  library: "#/library",
  glossary: "#/glossary",
  stage: (id: string) => `#/stages/${id}`,
  /** The page of the stage, at that lesson. */
  lesson: (stage: string, lesson: string) => `#/stages/${stage}/${lesson}`,
};

function subscribe(cb: () => void): () => void {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, () => window.location.hash));
}
