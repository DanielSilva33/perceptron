// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { stages } from "./content";
import { KEY, progress } from "./lib/progress";
import { go, render, unmount } from "./test/render";
import { stage } from "./test/stage";
import { text } from "./text";

const STAGES = [stage({ id: "map", number: 0, title: "O mapa" }), stage({ id: "maths", number: 1, title: "A matemática" })];

const words = (el: Element | null | undefined) => el?.textContent ?? "";

beforeEach(() => {
  window.location.hash = "";
  window.localStorage.clear();
  progress.refresh();
});
afterEach(unmount);

describe("App", () => {
  it("gives every address its page: heading, tab title and empty state", async () => {
    const el = render(<App stages={[]} terms={[]} />);
    const seen: [string, string, string][] = [
      ["#/", text.nav.roadmap, text.roadmap.empty.title],
      ["#/library", text.nav.library, text.library.empty.title],
      ["#/glossary", text.nav.glossary, text.glossary.empty.title],
      ["#/stages/map", text.stage.missing.title, text.stage.missing.heading],
      ["#/nope", text.notFound.title, text.notFound.heading],
    ];
    for (const [hash, h1, empty] of seen) {
      await go(hash);
      expect([...el.querySelectorAll("h1")].map(words)).toEqual([h1]);
      expect(words(el.querySelector(".empty-state h2"))).toBe(empty);
      expect(document.title).toBe(`${h1} · Perceptron`);
    }
    expect(words(el.querySelector(".empty-state code"))).toBe("/nope");
  });

  it("opens a stage that exists by its id", async () => {
    const el = render(<App stages={STAGES} />);
    await go("#/stages/maths");
    expect(words(el.querySelector("h1"))).toBe("A matemática");
    expect(words(el.querySelector(".empty-state h2"))).toBe(text.stage.preparing);
  });

  it("lists every stage of the site in the menu, each linking to its page", () => {
    const el = render(<App stages={stages} />);
    const links = [...el.querySelectorAll('nav a[href^="#/stages/"]')];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(stages.map((s) => `#/stages/${s.id}`));
    expect(links.map((a) => words(a.querySelector("span")))).toEqual(stages.map((s) => s.title));
  });

  it("lists every stage of the site on the roadmap, with its question, in place of the empty state", () => {
    const el = render(<App stages={stages} />);
    expect(el.querySelector("main .empty-state")).toBeNull();
    const rows = [...el.querySelectorAll(".roadmap-list li")];
    expect(rows.map((r) => [r.querySelector("a")?.getAttribute("href"), words(r.querySelector("a h3")), words(r.querySelector("a p"))]))
      .toEqual(stages.map((s) => [`#/stages/${s.id}`, `${s.number}. ${s.title}`, s.question]));
  });

  it("saves nothing when he only opens pages", async () => {
    render(<App stages={STAGES} />);
    for (const hash of ["#/stages/map", "#/stages/maths", "#/stages/nope", "#/glossary", "#/library", "#/"]) await go(hash);
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("tells him on every page that the storage is blocked or full, and the page still works", async () => {
    const real = Object.getOwnPropertyDescriptor(window, "localStorage");
    const refuse = (name: string) => () => { throw new DOMException("no", name); };
    try {
      for (const [problem, get] of [
        ["blocked", refuse("SecurityError")],
        ["full", () => ({ getItem: () => null, setItem: refuse("QuotaExceededError") })],
      ] as const) {
        Object.defineProperty(window, "localStorage", { configurable: true, get });
        const el = render(<App stages={STAGES} />);
        // That there is no room only shows when there is something to save.
        act(() => progress.setNote("map", problem));
        for (const [hash, h1] of [["#/stages/map", "O mapa"], ["#/library", text.nav.library], ["#/", text.nav.roadmap]] as const) {
          await go(hash);
          expect(words(el.querySelector("h1"))).toBe(h1);
          expect(words(el.querySelector('[role="alert"] strong'))).toBe(text.progress.problems[problem].title);
          expect(words(el.querySelector('[role="alert"] p'))).toBe(text.progress.problems[problem].body);
        }
        unmount();
      }
    } finally {
      if (real) Object.defineProperty(window, "localStorage", real);
      else Reflect.deleteProperty(window, "localStorage");
    }
    const el = render(<App stages={STAGES} />);
    await go("#/stages/maths");
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it("moves the focus to a new page, and leaves it alone on the first one", async () => {
    const el = render(<App stages={[]} />);
    expect(document.activeElement).toBe(document.body);
    await go("#/library");
    expect(document.activeElement).toBe(el.querySelector("main"));
  });
});
