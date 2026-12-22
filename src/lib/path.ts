// What the roadmap says about the whole path: how big a stage is, how far he is, and where he goes on.
import type { Stage } from "@/content";
import { isDone, stageSteps, type State, type Step } from "./progress";
import { parseRoute } from "./router";

/** What it takes to finish a stage, so extra content is not in it: the same things as `stageSteps`. */
export function stageSize(stage: Stage): { lessons: number; minutes: number } {
  const timed = [...stage.lessons, ...stage.items.filter((i) => i.essential), ...(stage.exercise ? [stage.exercise] : [])];
  return { lessons: stage.lessons.length, minutes: timed.reduce((sum, { minutes }) => sum + minutes, 0) };
}

/** The id of a step on its stage's page. */
export const stepId = ({ kind, id }: Pick<Step, "kind" | "id">) => `${kind}-${id}`;

/**
 * Where he goes on: always a step that is not marked.
 * - start: he opened no stage yet.
 * - resume: in the stage where he stopped.
 * - next: nothing is left to do there, so in the first stage after it that has something.
 */
export interface Resume {
  kind: "start" | "resume" | "next";
  stage: Stage;
  step: Step;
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

  const route = state.last === null ? null : parseRoute(state.last);
  // The address may name a stage or a lesson that the content no longer has.
  const at = route?.name === "stage" ? stages.findIndex((s) => s.id === route.id) : -1;
  const last = stages[at];
  if (route?.name !== "stage" || !last) return first("start", stages);
  // From the lesson where he stopped onwards; what he left behind comes after.
  const lesson = last.lessons.findIndex((l) => l.id === route.lesson);
  const step = todo(last, Math.max(lesson, 0)) ?? todo(last);
  return step ? { kind: "resume", stage: last, step } : first("next", [...stages.slice(at + 1), ...stages.slice(0, at)]);
}
