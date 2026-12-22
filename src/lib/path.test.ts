import { describe, expect, it } from "vitest";
import { FULL, lesson } from "@/test/content";
import { stage } from "@/test/stage";
import { resume, stageSize } from "./path";
import type { State } from "./progress";
import { href } from "./router";

const after = stage({ id: "after", number: 1, title: "Depois", lessons: [lesson("three")] });
const empty = stage({ id: "empty", number: 2, title: "Vazia" });
const STAGES = [FULL, after, empty];
const ALL_FULL = { lesson: ["one", "two"], item: ["must"], exercise: ["ex"], question: ["q"] };
const state = (last: string | null, done: Partial<State["done"]> = {}): State =>
  ({ version: 1, last, notes: {}, done: { lesson: [], item: [], exercise: [], question: [], ...done } });
const seen = (s: State, stages = STAGES) => {
  const r = resume(stages, s);
  return r && [r.kind, r.stage.id, r.lesson?.id ?? null];
};

describe("stageSize", () => {
  it("adds what it takes to finish the stage, without the extra content", () => {
    expect(stageSize(FULL)).toEqual({ lessons: 2, minutes: 5 + 5 + 10 + 30 });
    expect(stageSize(empty)).toEqual({ lessons: 0, minutes: 0 });
  });
});

describe("resume", () => {
  it("starts at the first stage that is not done", () => {
    expect(seen(state(null))).toEqual(["start", "full", "one"]);
    expect(seen(state(null, ALL_FULL))).toEqual(["start", "after", "three"]);
    expect(seen(state(null), [empty])).toEqual(["start", "empty", null]);
    expect(seen(state(null), [])).toBeNull();
  });

  it("goes back to the lesson where he stopped, or to the first one not done", () => {
    expect(seen(state(href.lesson("full", "two")))).toEqual(["resume", "full", "two"]);
    expect(seen(state(href.stage("full")))).toEqual(["resume", "full", "one"]);
    expect(seen(state(href.stage("full"), { lesson: ["one"] }))).toEqual(["resume", "full", "two"]);
    expect(seen(state(href.stage("empty")))).toEqual(["resume", "empty", null]);
  });

  it("survives a stage or a lesson that is gone", () => {
    expect(seen(state(href.stage("gone")))).toEqual(["start", "full", "one"]);
    expect(seen(state(href.lesson("full", "gone")))).toEqual(["resume", "full", "one"]);
    expect(seen(state("#/what"))).toEqual(["start", "full", "one"]);
  });

  it("goes to the next stage with something to do when the last one is done, and stays when none has", () => {
    expect(seen(state(href.lesson("full", "two"), ALL_FULL))).toEqual(["next", "after", "three"]);
    expect(seen(state(href.stage("after"), { lesson: ["three"] }))).toEqual(["next", "full", "one"]);
    expect(seen(state(href.lesson("full", "two"), { ...ALL_FULL, lesson: ["one", "two", "three"] }))).toEqual(["resume", "full", "two"]);
  });
});
