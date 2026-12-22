// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { render, unmount } from "@/test/render";
import { stage } from "@/test/stage";
import { text } from "@/text";
import { Sidebar } from "./Sidebar";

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
    expect([...el.querySelectorAll(".side-stages a")].map((a) => a.textContent)).toEqual(["0O mapa", "1A matemática"]);
    expect(el.querySelector(".side-empty")).toBeNull();
    expect(current(el)).toEqual(["#/stages/maths"]);
    expect(el.querySelector(".side-page")?.textContent).toBe("A matemática");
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
