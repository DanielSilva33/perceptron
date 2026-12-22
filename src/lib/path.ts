// What the roadmap says about the whole path: how big a stage is, how far he is, and where he goes on.
import type { Lesson, Stage } from "@/content";
import { stageProgress, type State } from "./progress";
import { parseRoute } from "./router";

/** What it takes to finish a stage, so extra content is not in it: the same things `stageProgress` counts. */
export function stageSize(stage: Stage): { lessons: number; minutes: number } {
  const timed = [...stage.lessons, ...stage.items.filter((i) => i.essential), ...(stage.exercise ? [stage.exercise] : [])];
  return { lessons: stage.lessons.length, minutes: timed.reduce((sum, { minutes }) => sum + minutes, 0) };
}

/**
 * Where he goes on.
 * - start: he opened no stage yet.
 * - resume: the stage and the lesson where he stopped.
 * - next: the stage where he stopped is done, so the first one after it that is not.
 */
export interface Resume {
  kind: "start" | "resume" | "next";
  stage: Stage;
  /** Null when the stage has no lesson to go to. */
  lesson: Lesson | null;
}

/** Null only when there are no stages. */
export function resume(stages: readonly Stage[], state: State): Resume | null {
  const open = (s: Stage) => {
    const { done, total } = stageProgress(s, state);
    return done < total;
  };
  const firstOpenLesson = (s: Stage) => s.lessons.find((l) => !state.done.lesson.includes(l.id)) ?? null;

  const route = state.last === null ? null : parseRoute(state.last);
  // The address may name a stage or a lesson that the content no longer has.
  const at = route?.name === "stage" ? stages.findIndex((s) => s.id === route.id) : -1;
  const last = stages[at];
  if (route?.name === "stage" && last) {
    const next = stageProgress(last, state).state === "done" ? [...stages.slice(at + 1), ...stages.slice(0, at)].find(open) : undefined;
    if (next) return { kind: "next", stage: next, lesson: firstOpenLesson(next) };
    return { kind: "resume", stage: last, lesson: last.lessons.find((l) => l.id === route.lesson) ?? firstOpenLesson(last) };
  }
  const first = stages.find(open) ?? stages[0];
  return first ? { kind: "start", stage: first, lesson: firstOpenLesson(first) } : null;
}
