import type { Stage } from "@/content";
import { text } from "@/text";
import type { Route } from "./router";

/** The page's name: its heading, the tab's title and the bar on a phone. */
export function pageName(route: Route, stage: Stage | undefined): string {
  if (route.name === "stage") return stage?.title ?? text.stage.missing.title;
  if (route.name === "not_found") return text.notFound.title;
  return text.nav[route.name];
}
