// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { progress } from "@/lib/progress";
import { lesson } from "@/test/content";
import { render, unmount } from "@/test/render";
import { stage } from "@/test/stage";
import { text } from "@/text";
import { Sidebar } from "./Sidebar";

beforeEach(() => {
  window.localStorage.clear();
  progress.refresh();
});
afterEach(unmount);

const STAGES = [stage({ id: "map", number: 0, title: "O mapa" }), stage({ id: "maths", number: 1, title: "A matemática" })];
const current = (el: Element) => [...el.querySelectorAll('[aria-current="page"]')].map((a) => a.getAttribute("href"));

describe("Sidebar", () => {
  it("lists the pages, and says there are no stages yet", () => {
    const el = render(<Sidebar route={{ name: "library" }} page="Biblioteca" stages={[]} />);
    expect([...el.querySelectorAll(".side-item")].map((a) => a.textContent)).toEqual(["Trilha", "Biblioteca", "Glossário"]);
    expect(el.querySelector(".side-empty")?.textContent).toBe(text.nav.noStages);
    expect(current(el)).toEqual(["#/library"]);
  });

  it("lists the stages in order and marks the open one", () => {
    const el = render(<Sidebar route={{ name: "stage", id: "maths" }} page="A matemática" stages={STAGES} />);
    expect([...el.querySelectorAll(".side-stages a")].map((a) => [a.querySelector("i")?.textContent, a.querySelector("span")?.textContent])).toEqual([["0", "O mapa"], ["1", "A matemática"]]);
    expect(el.querySelector(".side-empty")).toBeNull();
    expect(current(el)).toEqual(["#/stages/maths"]);
    expect(el.querySelector(".side-page")?.textContent).toBe("A matemática");
  });

  it("shows the state of each stage by a word and a shape, and changes with a mark", () => {
    const two = { lessons: [lesson("one"), lesson("two")] };
    const el = render(<Sidebar route={{ name: "roadmap" }} page="Trilha" stages={[
      stage({ id: "whole", number: 0, title: "Inteira", ...two, complete: true }),
      stage({ id: "part", number: 1, title: "Em parte", ...two }),
      stage({ id: "empty", number: 2, title: "Vazia" }),
    ]} />);
    const seen = () => [...el.querySelectorAll(".stage-status-icon")].map((s) => s.textContent);
    const shapes = () => [...el.querySelectorAll(".stage-status-icon")].map((s) => s.querySelector("svg")?.innerHTML);
    const { not_started, in_progress, done } = text.stage.states;
    expect(seen()).toEqual([not_started, not_started, text.stage.preparing]);
    const before = shapes();
    act(() => progress.setDone("lesson", "one", true));
    expect(seen()).toEqual([in_progress, in_progress, text.stage.preparing]);
    const half = shapes();
    act(() => progress.setDone("lesson", "two", true));
    expect(seen()).toEqual([done, in_progress, text.stage.preparing]);
    expect(new Set([before[0], half[0], shapes()[0]]).size).toBe(3);
    // Nothing to mark, so no state: no icon either.
    expect(shapes()[2]).toBeUndefined();
    act(() => progress.setDone("lesson", "two", false));
    expect(seen()).toEqual([in_progress, in_progress, text.stage.preparing]);
  });

  it("opens the phone menu, and closes it on Escape with the focus back on its button", () => {
    const el = render(<Sidebar route={{ name: "roadmap" }} page="Trilha" stages={[]} />);
    const button = el.querySelector<HTMLButtonElement>(".side-toggle");
    act(() => button?.click());
    expect(button?.getAttribute("aria-expanded")).toBe("true");
    expect(button?.textContent).toBe(text.menu.close);
    act(() => { el.querySelector(".side-item")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect(button?.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("gives the focus to the menu button when the page tapped is the one already open", () => {
    const el = render(<Sidebar route={{ name: "roadmap" }} page="Trilha" stages={[]} />);
    const button = el.querySelector<HTMLButtonElement>(".side-toggle");
    const open = el.querySelector<HTMLAnchorElement>('[aria-current="page"]');
    act(() => button?.click());
    act(() => { open?.focus(); open?.click(); });
    expect(button?.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });
});
