// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { progress } from "@/lib/progress";
import { href } from "@/lib/router";
import { FULL, item, lesson } from "@/test/content";
import { go, render, unmount } from "@/test/render";
import { stage } from "@/test/stage";
import { text } from "@/text";

const STAGES = [FULL, stage({ id: "short", number: 1, title: "Curta", lessons: [lesson("three")], complete: true }), stage({ id: "empty", number: 2, title: "Vazia" })];
const words = (el: Element | null | undefined) => el?.textContent ?? "";
const click = (el: Element | null | undefined) => act(() => (el as HTMLElement).click());
const check = (el: Element, name: string) => el.querySelector<HTMLInputElement>(`input[aria-label="${name}"]`);

beforeEach(() => {
  window.location.hash = "";
  window.localStorage.clear();
  progress.refresh();
});
afterEach(() => {
  unmount();
  vi.unstubAllGlobals();
});

describe("Roadmap", () => {
  it("makes each card one link, named by its title, with its state, count and size", () => {
    act(() => {
      progress.setDone("lesson", "one", true);
      progress.setDone("lesson", "three", true);
    });
    const el = render(<App stages={STAGES} />);
    const rows = [...el.querySelectorAll(".roadmap-list > li")];
    expect(rows.map((r) => r.querySelectorAll("a, button, input, [tabindex]").length)).toEqual([1, 1, 1]);
    expect(rows.map((r) => {
      const link = r.querySelector("a");
      const bar = r.querySelector("progress");
      return [link?.getAttribute("href"), words(document.getElementById(link?.getAttribute("aria-labelledby") ?? "")), words(r.querySelector(".pill")), words(r.querySelector(".stage-count")), words(r.querySelector(".stage-size")), bar?.value, bar?.max];
    })).toEqual([
      [href.stage("full"), "0. Etapa cheia", "Em andamento", "1 de 5 passos concluídos", "2 lições · 50 min", 1, 5],
      [href.stage("short"), "1. Curta", "Concluída", "1 de 1 passo concluído", "1 lição · 5 min", 1, 1],
      [href.stage("empty"), "2. Vazia", "", "", "", undefined, undefined],
    ]);
    // The states differ in shape too, not only in colour and in words.
    expect(rows.map((r) => r.querySelector(".progress-mark")?.getAttribute("data-state"))).toEqual(["part", "full", "empty"]);
    expect(el.querySelector(".progress-track")?.getAttribute("aria-label")).toBe("1 de 3 etapas concluídas, 2 de 6 passos concluídos, o resto está em preparação");
  });

  it("says only that a stage with no content is in preparation", () => {
    const el = render(<App stages={[stage({ id: "empty", number: 0, title: "Vazia" })]} />);
    expect(words(el.querySelector(".stage-facts"))).toBe("Em preparação");
    expect(el.querySelector(".roadmap-list progress, .roadmap-list .pill")).toBeNull();
    expect(words(el)).not.toContain("0 de 0");
    expect(el.querySelector(".progress-track")?.getAttribute("aria-label")).toBe("0 de 1 etapas concluídas");
    expect(el.querySelector(".roadmap-continue")).toBeNull();
    expect(words(el.querySelector(".roadmap-rest"))).toContain(text.roadmap.rest.preparing.title);
  });

  it("never looks finished while a stage has content to come, and says so", () => {
    act(() => progress.setDone("lesson", "three", true));
    const part = stage({ id: "part", number: 0, title: "Em parte", lessons: [lesson("three")] });
    const el = render(<App stages={[part]} />);
    const row = el.querySelector(".roadmap-list > li");
    expect([row?.getAttribute("data-state"), words(row?.querySelector(".pill")), words(row?.querySelector(".stage-count"))])
      .toEqual(["in_progress", "Em andamento", "1 de 1 passo concluído, o resto está em preparação"]);
    expect(row?.querySelector(".progress-mark")?.getAttribute("data-state")).toBe("part");
    for (const bar of el.querySelectorAll("progress")) expect(bar.value).toBeLessThan(bar.max);
    expect(el.querySelector("progress[data-done]")).toBeNull();
    expect(words(el.querySelector(".roadmap-rest"))).toContain(text.roadmap.rest.preparing.title);
    unmount();
    expect(words(render(<App stages={[{ ...part, complete: true }]} />).querySelector(".roadmap-rest"))).toContain(text.roadmap.rest.done.title);
  });

  it("goes on to the next thing to do, and opens the page there", async () => {
    act(() => {
      progress.setDone("lesson", "one", true);
      progress.setDone("lesson", "two", true);
      progress.setLast(href.lesson("full", "two"));
    });
    const el = render(<App stages={STAGES} />);
    for (const [kind, id, name] of [["item", "must", "Conteúdo: Item must"], ["exercise", "ex", "Exercício: Fazer"], ["question", "q", "Pergunta: Por quê?"]] as const) {
      await go(href.roadmap);
      const card = el.querySelector(".roadmap-continue");
      expect(words(card)).toContain(name);
      await go(card?.getAttribute("href") ?? "");
      expect(document.activeElement?.id).toBe(`${kind}-${id}`);
      expect(progress.get().state.last).toBe(href.lesson("full", "two"));
      act(() => progress.setDone(kind, id, true));
    }
    await go(href.roadmap);
    expect(el.querySelector(".roadmap-continue")?.getAttribute("href")).toBe(href.lesson("short", "three"));
  });

  it("says where to start, then the stage and the lesson where he stopped", async () => {
    const el = render(<App stages={STAGES} />);
    const card = () => el.querySelector(".roadmap-continue");
    expect(words(card())).toContain(text.roadmap.resume.start);
    await go(href.lesson("full", "two"));
    await go(href.roadmap);
    expect(card()?.getAttribute("href")).toBe(href.lesson("full", "two"));
    for (const part of [text.roadmap.resume.resume, "0. Etapa cheia", "Lição 2: Título two"]) expect(words(card())).toContain(part);
  });
});

describe("StagePage", () => {
  it("shows the parts in the order of the spec, essential content first", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    expect([...el.querySelectorAll("main h2")].map(words)).toEqual([text.stage.why, text.stage.lessons, text.stage.items, text.stage.exercise, text.stage.questions, text.stage.note.title]);
    expect([...el.querySelectorAll(".item a")].map((a) => a.getAttribute("href"))).toEqual(["https://example.org/must", "https://example.org/extra"]);
    expect([...el.querySelectorAll(".stage-end a")].map((a) => a.getAttribute("href"))).toEqual([href.roadmap, href.stage("short")]);
    expect(el.querySelector(".lesson .block a")?.getAttribute("href")).toBe(href.glossary);
    await go(href.stage("short"));
    expect([...el.querySelectorAll("main h2")].map(words)).toEqual([text.stage.lessons, text.stage.note.title]);
  });

  it("shows no state and no bar in a stage where nothing can be marked yet", async () => {
    const el = render(<App stages={[stage({ id: "bare", number: 0, title: "Só extra", items: [item("extra", false)] })]} />);
    await go(href.stage("bare"));
    expect(words(el.querySelector(".stage-head"))).toBe("Em preparação");
    expect(el.querySelector("main progress")).toBeNull();
  });

  it("shows the sources of each lesson, or that it has none yet", async () => {
    const source = { title: "Paper", author: "Autora", url: "https://example.org/p", checkedOn: "2026-12-01" };
    const el = render(<App stages={[stage({ id: "s", number: 0, title: "Etapa", lessons: [{ ...lesson("one"), sources: [source] }, lesson("two")] })]} />);
    await go(href.stage("s"));
    const [one, two] = [...el.querySelectorAll(".lesson .sources")];
    expect([one?.querySelector("a")?.getAttribute("href"), words(one).includes(text.stage.noSources)]).toEqual([source.url, false]);
    expect([two?.querySelector("a"), words(two)]).toEqual([null, `${text.stage.sources}${text.stage.noSources}`]);
  });

  it("marks every kind as done, counts it, and undoes it", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    const { marks } = text.stage;
    const names = [`${marks.lesson}: Título one`, `${marks.lesson}: Título two`, `${marks.item}: Item must`, `${marks.exercise}: Fazer`, `${marks.question}: Por quê?`];
    for (const name of names) click(check(el, name));
    expect(words(el.querySelector(".stage-head"))).toContain("5 de 5 passos concluídos");
    expect(words(el.querySelector(".stage-head .pill"))).toBe(text.stage.states.done);
    click(check(el, names[3] ?? ""));
    expect(progress.get().state.done).toEqual({ lesson: ["one", "two"], item: ["must"], exercise: [], question: ["q"] });
    expect(words(el.querySelector(".stage-head .pill"))).toBe(text.stage.states.in_progress);
  });

  it("hides the answer until he asks", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    const answer = el.querySelector("#answer-q");
    const button = el.querySelector('[aria-controls="answer-q"]');
    expect([answer?.hasAttribute("hidden"), button?.getAttribute("aria-expanded")]).toEqual([true, "false"]);
    click(button);
    expect([answer?.hasAttribute("hidden"), button?.getAttribute("aria-expanded")]).toEqual([false, "true"]);
  });

  it("keeps the note of the stage", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    const field = el.querySelector("textarea");
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(field, "lembrar");
      field?.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(progress.get().state.notes).toEqual({ full: "lembrar" });
    await go(href.stage("short"));
    expect(el.querySelector("textarea")?.value).toBe("");
    await go(href.stage("full"));
    expect(el.querySelector("textarea")?.value).toBe("lembrar");
  });

  it("opens at the lesson of the address, and does not lose it when the stage is opened again", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.lesson("full", "two"));
    expect(document.activeElement).toBe(el.querySelector("#lesson-two"));
    await go(href.stage("full"));
    expect(document.activeElement).toBe(el.querySelector("main"));
    expect(progress.get().state.last).toBe(href.lesson("full", "two"));
    await go(href.lesson("full", "gone"));
    expect(words(el.querySelector("h1"))).toBe("Etapa cheia");
    expect(progress.get().state.last).toBe(href.lesson("full", "two"));
    await go(href.stage("short"));
    expect(progress.get().state.last).toBe(href.stage("short"));
  });

  it("keeps the lesson he scrolls to, and not the one the page opened on", async () => {
    let tell: (entries: { isIntersecting: boolean; target: Element | null }[]) => void = () => {};
    vi.stubGlobal("IntersectionObserver", class {
      constructor(cb: typeof tell) { tell = cb; }
      observe() {}
      disconnect() {}
    });
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    const cross = (id: string) => act(() => tell([{ isIntersecting: true, target: el.querySelector(`#lesson-${id}`) }]));
    cross("one");
    expect(progress.get().state.last).toBe(href.stage("full"));
    cross("two");
    expect(progress.get().state.last).toBe(href.lesson("full", "two"));
  });
});
