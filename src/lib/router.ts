// From ultron/web, src/lib/router.ts; changed: this site's routes, a stage id is checked and not decoded.
import { useSyncExternalStore } from "react";

// Hash routing: any static server can serve the site, with no rewrite rules. The addresses are in English on
// purpose: they are saved with the progress, so they must not change with the language.

export type Route =
  | { name: "roadmap" }
  | { name: "stage"; id: string }
  | { name: "library" }
  | { name: "glossary" }
  | { name: "not_found"; path: string };

const STAGE = /^\/stages\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/") return { name: "roadmap" };
  if (path === "/library") return { name: "library" };
  if (path === "/glossary") return { name: "glossary" };
  const id = STAGE.exec(path)?.[1];
  return id ? { name: "stage", id } : { name: "not_found", path };
}

export const href = {
  roadmap: "#/",
  library: "#/library",
  glossary: "#/glossary",
  stage: (id: string) => `#/stages/${id}`,
};

function subscribe(cb: () => void): () => void {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, () => window.location.hash));
}
