import type { Stage } from "./content";
import { Shell } from "./components/Shell";
import { pageName } from "./lib/pageName";
import { useRoute } from "./lib/router";
import { Glossary } from "./views/Glossary";
import { Library } from "./views/Library";
import { NotFound } from "./views/NotFound";
import { Roadmap } from "./views/Roadmap";
import { StagePage } from "./views/StagePage";

export function App({ stages }: { stages: readonly Stage[] }) {
  const route = useRoute();
  const stage = route.name === "stage" ? stages.find((s) => s.id === route.id) : undefined;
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
