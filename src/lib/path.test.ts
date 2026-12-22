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
const state = (last: string | null, done: Partial<State["done"]> = {}): State =>
  ({ version: 2, last, notes: {}, finished: {}, done: { lesson: [], item: [], exercise: [], question: [], ...done } });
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
  it("starts at the first thing to do", () => {
    expect(seen(state(null))).toEqual(["start", "full", "lesson-one"]);
    expect(seen(state(null, ALL_FULL))).toEqual(["start", "after", "lesson-three"]);
    expect(seen(state(null), [empty, after])).toEqual(["start", "after", "lesson-three"]);
  });

  it("goes back to the lesson where he stopped, or to the first one not done", () => {
    expect(seen(state(href.lesson("full", "two")))).toEqual(["resume", "full", "lesson-two"]);
    expect(seen(state(href.stage("full")))).toEqual(["resume", "full", "lesson-one"]);
    expect(seen(state(href.stage("full"), { lesson: ["one"] }))).toEqual(["resume", "full", "lesson-two"]);
  });

  it("goes on from a lesson that is done, through every step, and then to what he left behind", () => {
    const at = (done: Partial<State["done"]>) => seen(state(href.lesson("full", "two"), done));
    expect(seen(state(href.lesson("full", "one"), { lesson: ["one"] }))).toEqual(["resume", "full", "lesson-two"]);
    expect(at({ lesson: ["two"] })).toEqual(["resume", "full", "item-must"]);
    expect(at({ lesson: ["two"], item: ["must"] })).toEqual(["resume", "full", "exercise-ex"]);
    expect(at({ lesson: ["two"], item: ["must"], exercise: ["ex"] })).toEqual(["resume", "full", "question-q"]);
    expect(at({ ...ALL_FULL, lesson: ["two"] })).toEqual(["resume", "full", "lesson-one"]);
  });

  it("survives a stage or a lesson that is gone", () => {
    expect(seen(state(href.stage("gone")))).toEqual(["start", "full", "lesson-one"]);
    expect(seen(state(href.lesson("full", "gone")))).toEqual(["resume", "full", "lesson-one"]);
    expect(seen(state("#/what"))).toEqual(["start", "full", "lesson-one"]);
  });

  it("leaves a stage with nothing left to do, complete or not, or with nothing written", () => {
    expect(seen(state(href.lesson("full", "two"), ALL_FULL))).toEqual(["next", "after", "lesson-three"]);
    expect(seen(state(href.stage("after"), { lesson: ["three"] }))).toEqual(["next", "full", "lesson-one"]);
    expect(seen(state(href.stage("empty")))).toEqual(["next", "full", "lesson-one"]);
  });

  it("goes nowhere when all that is written is done", () => {
    expect(seen(state(href.lesson("full", "two"), { ...ALL_FULL, lesson: ["one", "two", "three"] }))).toBeNull();
    expect(seen(state(null), [empty])).toBeNull();
    expect(seen(state(null), [])).toBeNull();
  });
});
