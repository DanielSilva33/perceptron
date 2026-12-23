// What the index of a stage lists, and which part of the page he is reading.
import type { Id, Stage } from "@/content";
import { stepId } from "./path";
import { SECTIONS, type Section } from "./router";

/** The parts of the page after the lessons that this stage has. */
export function stageSections({ items, exercise, questions }: Stage): Section[] {
  const has: Record<Section, boolean> = { items: items.length > 0, exercise: exercise !== null, questions: questions.length > 0, note: true };
  return SECTIONS.filter((s) => has[s]);
}

export const lessonId = (id: Id) => stepId({ kind: "lesson", id });

/** The ids on the page of everything in the index of a stage, in its order. */
export const indexIds = (stage: Stage): string[] => [...stage.lessons.map((l) => lessonId(l.id)), ...stageSections(stage)];

/**
 * The part he is reading: the last one that starts above a line near the top of the screen, or none before the first.
 * `tops` are from the top of the screen and in order; `past` is how much the page has scrolled, `left` how much it still can.
 * What is at the end of the page never gets near the top, so over the last screen the line goes down to the bottom.
 */
export function readingAt(tops: readonly { id: string; top: number }[], { height, past, left }: { height: number; past: number; left: number }): string | null {
  const high = height * 0.2;
  const last = Math.min(height - high, past + left);
  const line = left < last ? high + (height - high) * (1 - left / last) : high;
  return tops.findLast((t) => t.top <= line)?.id ?? null;
}
