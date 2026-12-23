import { describe, expect, it } from "vitest";
import { FULL, lesson } from "@/test/content";
import { stage } from "@/test/stage";
import { resume, stageSize, stepId } from "./path";
import type { State } from "./progress";
import { href } from "./router";

const after = stage({ id: "after", number: 1, title: "Depois", lessons: [lesson("three")] });
const empty = stage({ id: "empty", number: 2, title: "Vazia" });
const STAGES = [FULL, after, empty];
const ALL_FULL = { lesson: ["one", "two"], item: ["must"], exercise: ["ex"], question: ["q"] };
const state = (places: string[], done: Partial<State["done"]> = {}): State =>
  ({ version: 3, places, notes: {}, finished: {}, done: { lesson: [], item: [], exercise: [], question: [], ...done } });
const seen = (s: State, stages = STAGES) => {
  const r = resume(stages, s);
  return r && [r.kind, r.stage.id, stepId(r.step)];
};

describe("stageSize", () => {
  it("adds what it takes to finish the stage, without the extra content", () => {
    expect(stageSize(FULL)).toEqual({ lessons: 2, minutes: 5 + 5 + 10 + 30 });
    expect(stageSize(empty)).toEqual({ lessons: 0, minutes: 0 });
  });
});

describe("resume", () => {
  const marked = (places: string[], done: Partial<State["done"]>, stages = STAGES) => seen(state(places, done), stages);
  const ONE = href.lesson("full", "one");
  const TWO = href.lesson("full", "two");
  const THREE = href.lesson("after", "three");

  it("starts at the first thing to do while nothing is marked, whatever an old save says he opened", () => {
    for (const places of [[], [href.stage("after")], [TWO], [href.stage("gone")], ["#/what"]]) expect(marked(places, {})).toEqual(["start", "full", "lesson-one"]);
    expect(marked([], {}, [empty, after])).toEqual(["start", "after", "lesson-three"]);
    // Extra content is no step.
    expect(marked([], { item: ["extra"] })).toEqual(["start", "full", "lesson-one"]);
  });

  it("goes on from the step he marked last, through every step, and then to what he left behind", () => {
    expect(marked([ONE], { lesson: ["one"] })).toEqual(["resume", "full", "lesson-two"]);
    expect(marked([TWO], { lesson: ["two"] })).toEqual(["resume", "full", "item-must"]);
    expect(marked([TWO, href.part("full", { kind: "item", id: "must" })], { lesson: ["two"], item: ["must"] })).toEqual(["resume", "full", "exercise-ex"]);
    expect(marked([href.part("full", { kind: "question", id: "q" }), ONE], { lesson: ["one"], question: ["q"] })).toEqual(["resume", "full", "lesson-two"]);
    expect(marked([TWO], { ...ALL_FULL, lesson: ["two"] })).toEqual(["resume", "full", "lesson-one"]);
  });

  it("is in the stage of the last mark, not in the furthest one", () => {
    const more = { ...after, lessons: [lesson("three"), lesson("four")] };
    const done = { lesson: ["one", "three"] };
    expect(marked([ONE, THREE], done, [FULL, more])).toEqual(["resume", "after", "lesson-four"]);
    expect(marked([THREE, ONE], done, [FULL, more])).toEqual(["resume", "full", "lesson-two"]);
  });

  it("believes the place of an old save only in a stage with a mark, and goes on after its marks", () => {
    const done = { lesson: ["one"] };
    expect(marked([TWO], done)).toEqual(["resume", "full", "lesson-two"]);
    expect(marked([href.stage("full")], { lesson: ["one", "three"] })).toEqual(["resume", "full", "lesson-two"]);
    for (const places of [[], [href.stage("after")], [href.stage("gone")], ["#/what"]]) expect(marked(places, done)).toEqual(["resume", "full", "lesson-two"]);
  });

  it("leaves a stage with nothing left to do for the next one, and then for the ones before", () => {
    expect(marked([TWO], ALL_FULL)).toEqual(["next", "after", "lesson-three"]);
    expect(marked([THREE], { lesson: ["three"] })).toEqual(["next", "full", "lesson-one"]);
  });

  it("goes nowhere when all that is written is done", () => {
    expect(marked([TWO, THREE], { ...ALL_FULL, lesson: ["one", "two", "three"] })).toBeNull();
    expect(marked([], {}, [empty])).toBeNull();
    expect(marked([], {}, [])).toBeNull();
  });
});
