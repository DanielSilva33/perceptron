import { describe, expect, it } from "vitest";
import { FULL } from "@/test/content";
import { stage } from "@/test/stage";
import { indexIds, readingAt, stageSections } from "./reading";

describe("the index of a stage", () => {
  it("lists the lessons, then only the parts that the stage has", () => {
    expect(indexIds(FULL)).toEqual(["lesson-one", "lesson-two", "items", "exercise", "questions", "note"]);
    expect(stageSections(stage({ id: "s", number: 0, title: "S", questions: FULL.questions }))).toEqual(["questions", "note"]);
  });
});

describe("readingAt", () => {
  /** A page of 3000 on a screen of 1000, scrolled to `past`. The last three parts all start in its last screen. */
  const page = [["a", 400], ["b", 1200], ["c", 2300], ["d", 2600], ["e", 2800]] as const;
  const at = (past: number) => readingAt(page.map(([id, y]) => ({ id, top: y - past })), { height: 1000, past, left: 2000 - past });

  it("is the last part above the line, and none before the first", () => {
    expect([0, 199, 200, 999, 1000].map(at)).toEqual([null, null, "a", "a", "b"]);
  });

  it("reaches every part of the last screen, in order", () => {
    const seen = Array.from({ length: 2001 }, (_, y) => at(y)).filter((id, i, all) => id !== all[i - 1]);
    expect(seen).toEqual([null, "a", "b", "c", "d", "e"]);
  });

  it("starts at the top also on a page that hardly scrolls, or does not", () => {
    const tops = [{ id: "a", top: 100 }, { id: "b", top: 500 }];
    expect(readingAt(tops, { height: 1000, past: 0, left: 50 })).toBe("a");
    expect(readingAt(tops, { height: 1000, past: 50, left: 0 })).toBe("b");
    expect(readingAt(tops, { height: 1000, past: 0, left: 0 })).toBe("a");
  });
});
