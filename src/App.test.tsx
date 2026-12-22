// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { stages } from "./content";
import { go, render, unmount } from "./test/render";
import { stage } from "./test/stage";
import { text } from "./text";

const STAGES = [stage({ id: "map", number: 0, title: "O mapa" }), stage({ id: "maths", number: 1, title: "A matemática" })];

const words = (el: Element | null | undefined) => el?.textContent ?? "";

beforeEach(() => { window.location.hash = ""; });
afterEach(unmount);

describe("App", () => {
  it("gives every address its page: heading, tab title and empty state", async () => {
    const el = render(<App stages={[]} />);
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
    expect(words(el.querySelector(".empty-state h2"))).toBe(text.stage.empty.title);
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
    expect(rows.map((r) => [r.querySelector("a")?.getAttribute("href"), words(r.querySelector("a")), words(r.querySelector("p"))]))
      .toEqual(stages.map((s) => [`#/stages/${s.id}`, `${s.number}. ${s.title}`, s.question]));
  });

  it("moves the focus to a new page, and leaves it alone on the first one", async () => {
    const el = render(<App stages={[]} />);
    expect(document.activeElement).toBe(document.body);
    await go("#/library");
    expect(document.activeElement).toBe(el.querySelector("main"));
  });
});
