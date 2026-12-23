import { useEffect } from "react";
import { glossary, type Stage, type Term } from "./content";
import { Shell } from "./components/Shell";
import { pageName } from "./lib/pageName";
import { stepId } from "./lib/path";
import { progress } from "./lib/progress";
import { href, useRoute } from "./lib/router";
import { Glossary } from "./views/Glossary";
import { Library } from "./views/Library";
import { NotFound } from "./views/NotFound";
import { Roadmap } from "./views/Roadmap";
import { StagePage } from "./views/StagePage";

export function App({ stages, terms = glossary }: { stages: readonly Stage[]; terms?: readonly Term[] }) {
  const route = useRoute();
  const stage = route.name === "stage" ? stages.find((s) => s.id === route.id) : undefined;
  const studying = stage?.id;
  const lesson = route.name === "stage" ? stage?.lessons.find((l) => l.id === route.lesson)?.id : undefined;
  const part = route.name === "stage" ? route.part : undefined;
  const section = route.name === "stage" ? route.section : undefined;

  useEffect(() => progress.follow(stages), [stages]);

  // The last place is where he studies. A look at the glossary, the library or the roadmap does not lose it, and opening
  // the same stage again does not lose the lesson. The stage page moves it from there, as he reads.
  useEffect(() => {
    if (!studying) return;
    if (lesson) progress.setLast(href.lesson(studying, lesson));
    else if (!progress.get().state.last?.startsWith(href.lesson(studying, ""))) progress.setLast(href.stage(studying));
  }, [studying, lesson]);

  return (
    <Shell route={route} page={pageName(route, stage)} stages={stages}>
      {route.name === "roadmap" && <Roadmap stages={stages} />}
      {route.name === "stage" && <StagePage stage={stage} at={lesson ? stepId({ kind: "lesson", id: lesson }) : part ? stepId(part) : section} next={stage && stages[stages.indexOf(stage) + 1]} />}
      {route.name === "library" && <Library stages={stages} />}
      {route.name === "glossary" && <Glossary terms={terms} term={route.term} />}
      {route.name === "not_found" && <NotFound path={route.path} />}
    </Shell>
  );
}
