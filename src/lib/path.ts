// What the roadmap says about the whole path: how big a stage is, how far he is, and where he goes on.
import type { Stage } from "@/content";
import { isDone, stageSteps, type State, type Step } from "./progress";
import { href, parseRoute } from "./router";

/** What it takes to finish a stage, so extra content is not in it: the same things as `stageSteps`. */
export function stageSize(stage: Stage): { lessons: number; minutes: number } {
  const timed = [...stage.lessons, ...stage.items.filter((i) => i.essential), ...(stage.exercise ? [stage.exercise] : [])];
  return { lessons: stage.lessons.length, minutes: timed.reduce((sum, { minutes }) => sum + minutes, 0) };
}

/** The id of a step on its stage's page. */
export const stepId = ({ kind, id }: Pick<Step, "kind" | "id">) => `${kind}-${id}`;

/**
 * Where he goes on: always a step that is not marked.
 * - start: nothing is marked, whatever he opened.
 * - resume: in the stage where he last marked a step.
 * - next: nothing is left to do there, so in the first stage after it that has something.
 */
export interface Resume {
  kind: "start" | "resume" | "next";
  stage: Stage;
  step: Step;
}

/** The stage where he last marked a step, and the index of that step in it. Null when no step is marked. */
function lastMarked(stages: readonly Stage[], state: State): { at: number; step: number } | null {
  const furthest = (s: Stage) => stageSteps(s).findLastIndex((step) => isDone(step, state));
  for (const place of state.places.toReversed()) {
    const route = parseRoute(place);
    const at = route.name === "stage" ? stages.findIndex((s) => s.id === route.id) : -1;
    const stage = stages[at];
    // The content may no longer have the stage, and an old save may name one that he only opened.
    if (!stage || furthest(stage) < 0) continue;
    const step = stageSteps(stage).findIndex((one) => isDone(one, state) && href.step(stage.id, one) === place);
    return { at, step: step < 0 ? furthest(stage) : step };
  }
  // Marks of an old save, which did not keep their order.
  const at = stages.findLastIndex((s) => furthest(s) >= 0);
  const stage = stages[at];
  return stage ? { at, step: furthest(stage) } : null;
}

/** Null when there is nothing to do: all that is written is marked. */
export function resume(stages: readonly Stage[], state: State): Resume | null {
  const todo = (s: Stage, from = 0) => stageSteps(s).slice(from).find((step) => !isDone(step, state));
  const first = (kind: Resume["kind"], among: readonly Stage[]): Resume | null => {
    for (const stage of among) {
      const step = todo(stage);
      if (step) return { kind, stage, step };
    }
    return null;
  };

  const last = lastMarked(stages, state);
  const stage = last && stages[last.at];
  if (!stage) return first("start", stages);
  // From the step he marked onwards; what he left behind comes after.
  const step = todo(stage, last.step + 1) ?? todo(stage);
  return step ? { kind: "resume", stage, step } : first("next", [...stages.slice(last.at + 1), ...stages.slice(0, last.at)]);
}
