import { describe, expect, it } from "vitest";
import { href, parseRoute, SECTIONS } from "./router";

describe("parseRoute", () => {
  it("maps every address the site links to", () => {
    expect(parseRoute("")).toEqual({ name: "roadmap" });
    expect(parseRoute("#")).toEqual({ name: "roadmap" });
    expect(parseRoute(href.roadmap)).toEqual({ name: "roadmap" });
    expect(parseRoute(href.library)).toEqual({ name: "library" });
    expect(parseRoute(href.glossary)).toEqual({ name: "glossary" });
    expect(parseRoute(href.term("machine-learning"))).toEqual({ name: "glossary", term: "machine-learning" });
    expect(parseRoute(`${href.library}?stage=map&done=no`)).toEqual({ name: "library" });
    expect(parseRoute(`${href.glossary}?q=a/b?`)).toEqual({ name: "glossary" });
    expect(parseRoute(`${href.term("token")}?q=x`)).toEqual({ name: "glossary", term: "token" });
    expect(parseRoute(href.stage("0"))).toEqual({ name: "stage", id: "0" });
    expect(parseRoute(href.stage("text-to-numbers"))).toEqual({ name: "stage", id: "text-to-numbers" });
    expect(parseRoute(href.lesson("map", "four-names"))).toEqual({ name: "stage", id: "map", lesson: "four-names" });
    for (const section of SECTIONS) expect(parseRoute(href.section("map", section))).toEqual({ name: "stage", id: "map", section });
    for (const kind of ["item", "exercise", "question"] as const) {
      expect(parseRoute(href.part("map", { kind, id: "a-1" }))).toEqual({ name: "stage", id: "map", part: { kind, id: "a-1" } });
    }
  });

  it("answers not found, and never throws, for anything else", () => {
    for (const path of ["/nope", "/stages", "/stages/", "/stages/a/", "/stages/a/B", "/stages/a/b/c", "/stages/a/note:b", "/stages/a/item:", "/stages/a/section:", "/stages/a/section:lessons", "/stages/A", "/stages/-a", "/stages/a%20b", "/stages/%E0%A4%A", "/library/", "/library/a", "/libraryx", "/glossary/", "/glossary/A", "/glossary/a/b", "/stages/a?b=1", "main-content"]) {
      expect(parseRoute(`#${path}`)).toEqual({ name: "not_found", path });
    }
  });
});
