import { describe, expect, it } from "vitest";
import { item } from "@/test/content";
import { stage } from "@/test/stage";
import { entries, filter, NO_FILTERS, readFilters, wayOut } from "./library";

const STAGES = [
  stage({ id: "map", number: 0, title: "O mapa", items: [item("a", false), { ...item("b", true), type: "video", language: "pt" }] }),
  stage({ id: "maths", number: 1, title: "A matemática", items: [{ ...item("c", true), type: "paper", level: "advanced" }] }),
];
const ALL = entries(STAGES);
const ids = (filters: Partial<typeof NO_FILTERS>, done: string[] = []) => filter(ALL, { ...NO_FILTERS, ...filters }, done).map((e) => e.item.id);

describe("the library", () => {
  it("has every item of every stage, the essential first in each", () => {
    expect(ids({})).toEqual(["b", "a", "c"]);
  });

  it("filters by each one and by all together", () => {
    expect(ids({ stage: "map" })).toEqual(["b", "a"]);
    expect(ids({ type: "video" })).toEqual(["b"]);
    expect(ids({ language: "en" })).toEqual(["a", "c"]);
    expect(ids({ level: "advanced" })).toEqual(["c"]);
    expect(ids({ done: "yes" }, ["a"])).toEqual(["a"]);
    expect(ids({ done: "no" }, ["a"])).toEqual(["b", "c"]);
    expect(ids({ stage: "map", language: "en", done: "no" }, ["b"])).toEqual(["a"]);
  });

  it("reads the filters of an address, and takes a value it does not know for none", () => {
    const read = (query: string) => readFilters(new URLSearchParams(query), STAGES);
    expect(read("")).toEqual(NO_FILTERS);
    expect(read("stage=maths&type=paper&language=en&level=advanced&done=no")).toEqual({ stage: "maths", type: "paper", language: "en", level: "advanced", done: "no" });
    expect(read("stage=nope&type=film&done=maybe&other=1")).toEqual(NO_FILTERS);
  });

  it("knows which filter to take off when nothing is left", () => {
    const out = (filters: Partial<typeof NO_FILTERS>) => wayOut(ALL, { ...NO_FILTERS, ...filters }, []);
    expect(out({ stage: "map", type: "paper" })).toEqual([{ off: "stage", count: 1 }, { off: "type", count: 2 }]);
    expect(out({ stage: "map", type: "video", language: "en", level: "advanced" })).toEqual([]);
  });
});
