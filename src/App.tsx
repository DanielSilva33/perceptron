import { useEffect } from "react";
import type { Stage } from "./content";
import { Shell } from "./components/Shell";
import { pageName } from "./lib/pageName";
import { progress } from "./lib/progress";
import { href, useRoute } from "./lib/router";
import { Glossary } from "./views/Glossary";
import { Library } from "./views/Library";
import { NotFound } from "./views/NotFound";
import { Roadmap } from "./views/Roadmap";
import { StagePage } from "./views/StagePage";

export function App({ stages }: { stages: readonly Stage[] }) {
  const route = useRoute();
  const stage = route.name === "stage" ? stages.find((s) => s.id === route.id) : undefined;
  const studying = stage?.id;

  // The last place is where he studies. A look at the glossary, the library or the roadmap does not lose it.
  useEffect(() => {
    if (studying) progress.setLast(href.stage(studying));
  }, [studying]);

  return (
    <Shell route={route} page={pageName(route, stage)} stages={stages}>
      {route.name === "roadmap" && <Roadmap stages={stages} />}
      {route.name === "stage" && <StagePage stage={stage} />}
      {route.name === "library" && <Library />}
      {route.name === "glossary" && <Glossary />}
      {route.name === "not_found" && <NotFound path={route.path} />}
    </Shell>
  );
}
