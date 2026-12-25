// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { KEY, progress } from "@/lib/progress";
import { href } from "@/lib/router";
import { FULL, item, lesson } from "@/test/content";
import { SAMPLE_TERMS } from "@/parts/sample";
import { go, render, unmount } from "@/test/render";
import { stage } from "@/test/stage";
import { text } from "@/text";

const STAGES = [FULL, stage({ id: "short", number: 1, title: "Curta", lessons: [lesson("three")] }), stage({ id: "empty", number: 2, title: "Vazia" })];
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
  vi.restoreAllMocks();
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
      return [link?.getAttribute("href"), words(link?.querySelector("h3") ?? null), words(r.querySelector(".pill")), words(r.querySelector(".stage-count")), words(r.querySelector(".stage-size")), bar?.value, bar?.max];
    })).toEqual([
      [href.stage("full"), "0. Etapa cheia", "Em andamento", "1 de 5 passos concluídos", "2 lições · 50 min", 1, 5],
      [href.stage("short"), "1. Curta", "Concluída", "1 de 1 passo concluído", "1 lição · 5 min", 1, 1],
      [href.stage("empty"), "2. Vazia", "", "", "", undefined, undefined],
    ]);
    // The states differ in shape too, not only in colour and in words.
    expect(rows.map((r) => r.querySelector(".progress-mark")?.getAttribute("data-state"))).toEqual(["part", "full", "empty"]);
    expect(el.querySelector(".progress-track")?.getAttribute("aria-label")).toBe("1 de 3 etapas concluídas, 2 de 6 passos concluídos");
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

  it("shows a stage as finished when all it has today is marked, and says all is done without naming a stage", () => {
    act(() => progress.setDone("lesson", "three", true));
    const part = stage({ id: "part", number: 0, title: "Em parte", lessons: [lesson("three")] });
    const el = render(<App stages={[part, stage({ id: "empty", number: 1, title: "Vazia" })]} />);
    const row = el.querySelector(".roadmap-list > li");
    expect([row?.getAttribute("data-state"), words(row?.querySelector(".stage-status")), words(row?.querySelector(".stage-count"))]).toEqual(["done", "Concluída", "1 de 1 passo concluído"]);
    expect(row?.querySelector(".progress-mark")?.getAttribute("data-state")).toBe("full");
    expect([row?.querySelector("progress")?.value, row?.querySelector("progress")?.max]).toEqual([1, 1]);
    expect(el.querySelector(".roadmap-continue")).toBeNull();
    const { title, body } = text.roadmap.rest.done;
    expect(words(el.querySelector(".roadmap-rest"))).toBe(title + body);
  });

  it("goes on to the next thing to do, and opens the page there", async () => {
    const el = render(<App stages={STAGES} />);
    act(() => {
      progress.setDone("lesson", "one", true);
      progress.setDone("lesson", "two", true);
    });
    for (const [kind, id, name] of [["item", "must", "Conteúdo: Item must"], ["exercise", "ex", "Exercício: Fazer"], ["question", "q", "Pergunta: Por quê?"]] as const) {
      await go(href.roadmap);
      const card = el.querySelector(".roadmap-continue");
      expect(words(card)).toContain(name);
      await go(card?.getAttribute("href") ?? "");
      expect(document.activeElement?.id).toBe(`${kind}-${id}`);
      act(() => progress.setDone(kind, id, true));
    }
    await go(href.roadmap);
    expect(el.querySelector(".roadmap-continue")?.getAttribute("href")).toBe(href.lesson("short", "three"));
  });

  describe("where he goes on", () => {
    const PATH = [0, 1, 2, 3, 4].map((n) => stage({ id: `s${n}`, number: n, title: `Etapa ${n}`, lessons: [lesson(`l${n}a`), lesson(`l${n}b`)] }));
    const NONE = { lesson: [], item: [], exercise: [], question: [] };
    const mark = (id: string, done = true) => act(() => progress.setDone("lesson", id, done));
    /** The card on the roadmap after he opens these pages and goes back. */
    const card = async (el: Element, ...opened: string[]) => {
      for (const hash of [...opened, href.roadmap]) await go(hash);
      const on = el.querySelector(".roadmap-continue");
      return [words(on?.querySelector(".roadmap-kind")), on?.getAttribute("href")];
    };
    const { start, resume, next } = text.roadmap.resume;

    it("is the start while nothing is marked, whatever he opened", async () => {
      const el = render(<App stages={PATH} />);
      expect(await card(el)).toEqual([start, href.lesson("s0", "l0a")]);
      expect(await card(el, href.stage("s2"))).toEqual([start, href.lesson("s0", "l0a")]);
      expect(await card(el, href.lesson("s2", "l2b"))).toEqual([start, href.lesson("s0", "l0a")]);
    });

    it("is after the last mark, in its stage, whatever he opened later", async () => {
      const el = render(<App stages={PATH} />);
      mark("l1a");
      expect(await card(el, href.stage("s4"))).toEqual([resume, href.lesson("s1", "l1b")]);
      for (const part of ["1. Etapa 1", "Lição 2: Título l1b"]) expect(words(el.querySelector(".roadmap-continue"))).toContain(part);
    });

    it("goes back as he takes his marks back", async () => {
      const el = render(<App stages={PATH} />);
      for (const id of ["l4a", "l1a", "l4b"]) mark(id);
      expect(await card(el)).toEqual([next, href.lesson("s0", "l0a")]);
      mark("l4b", false);
      expect(await card(el)).toEqual([resume, href.lesson("s1", "l1b")]);
      mark("l1a", false);
      expect(await card(el)).toEqual([resume, href.lesson("s4", "l4b")]);
      mark("l4a", false);
      expect(await card(el)).toEqual([start, href.lesson("s0", "l0a")]);
    });

    it("is in the next stage when all is marked in this one", async () => {
      const el = render(<App stages={PATH} />);
      for (const id of ["l1a", "l1b"]) mark(id);
      expect(await card(el)).toEqual([next, href.lesson("s2", "l2a")]);
    });

    it("does not believe the place of an older save or export in a stage with no mark, and loses nothing of it", async () => {
      const old = (lesson: string[]) => JSON.stringify({ version: 2, done: { ...NONE, lesson }, finished: {}, last: href.stage("s2"), notes: { s2: "nota" } });
      window.localStorage.setItem(KEY, old([]));
      act(() => progress.refresh());
      const el = render(<App stages={PATH} />);
      expect(await card(el)).toEqual([start, href.lesson("s0", "l0a")]);
      expect(progress.get()).toMatchObject({ state: { notes: { s2: "nota" } }, problem: null });
      act(() => { expect(progress.importText(old(["l1a"]))).toBeNull(); });
      expect(await card(el)).toEqual([resume, href.lesson("s1", "l1b")]);
      expect(progress.get()).toMatchObject({ state: { done: { lesson: ["l1a"] }, notes: { s2: "nota" } }, problem: null });
    });
  });
});

describe("what is added to a stage he had finished", () => {
  const { lessons, items, exercise, questions } = FULL;
  const before = { ...FULL, lessons: lessons.slice(0, 1), items: [], exercise: null, questions: [] };
  const never = stage({ id: "short", number: 1, title: "Curta", lessons: [lesson("three")] });
  const tags = (el: Element, where: string) => [...el.querySelectorAll(where)].filter((e) => e.querySelector(".pill-new, .stage-status-new")).map((e) => e.id || e.getAttribute("href"));

  it("is tagged in the trail, the menu, the page and on each new thing, until he marks it", async () => {
    render(<App stages={[before, never]} />);
    act(() => progress.setDone("lesson", "one", true));
    unmount();
    const el = render(<App stages={[{ ...FULL, lessons, items, exercise, questions }, { ...never, lessons: [lesson("three"), lesson("four")] }]} />);
    const row = el.querySelector(".roadmap-list > li");
    expect([words(row?.querySelector(".stage-status")), words(row?.querySelector(".stage-count"))]).toEqual(["Em andamento Novo", "1 de 5 passos concluídos"]);
    expect([tags(el, ".stage-card"), tags(el, ".menu-item")]).toEqual([[href.stage("full")], [href.stage("full")]]);
    // In the menu a star takes the place of the tag, and the word is still there for who hears the page.
    expect(words(el.querySelector(".menu-item .stage-status-new"))).toBe("Novo");
    expect(el.querySelector(".menu-item .pill-new")).toBeNull();

    await go(href.stage("full"));
    expect(words(el.querySelector(".stage-head .stage-status"))).toBe("Em andamento Novo");
    const { marks } = text.stage;
    const left = ["lesson-two", "item-must", "exercise-ex", "question-q"];
    for (const name of [`${marks.lesson}: Título two`, `${marks.item}: Item must`, `${marks.exercise}: Fazer`, `${marks.question}: Por quê?`]) {
      expect(tags(el, ".stage .card")).toEqual(left);
      expect(tags(el, ".menu-item")).toEqual([href.stage("full")]);
      click(check(el, name));
      left.shift();
    }
    expect(el.querySelector(".pill-new, .stage-status-new")).toBeNull();
    expect(words(el.querySelector(".stage-head .stage-status"))).toBe("Concluída");
  });
});

describe("StagePage", () => {
  it("shows the parts in the order of the spec, essential content first", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    expect([...el.querySelectorAll("main h2")].map(words)).toEqual([text.stage.why, text.stage.lessons, text.stage.items, text.stage.exercise, text.stage.questions, text.stage.note.title]);
    expect([...el.querySelectorAll(".item a")].map((a) => a.getAttribute("href"))).toEqual(["https://example.org/must", "https://example.org/extra"]);
    expect([...el.querySelectorAll(".stage-end a")].map((a) => a.getAttribute("href"))).toEqual([href.roadmap, href.stage("short")]);
    expect(el.querySelector(".lesson .block a")?.getAttribute("href")).toBe(href.term("token"));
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

  it("opens at the lesson of the address, and at the top without one or with one that is gone", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.lesson("full", "two"));
    expect(document.activeElement).toBe(el.querySelector("#lesson-two"));
    await go(href.stage("full"));
    expect(document.activeElement).toBe(el.querySelector("main"));
    await go(href.lesson("full", "gone"));
    expect(words(el.querySelector("h1"))).toBe("Etapa cheia");
    expect(document.activeElement).toBe(el.querySelector("main"));
  });

  /** Lays the page out, which happy-dom does not: each part 1000 px after the one before, on a screen of 1000. */
  const PARTS = ["lesson-one", "lesson-two", "items", "exercise", "questions", "note"];
  const scrollTo = (y: number) => act(() => {
    vi.stubGlobal("scrollY", y);
    window.dispatchEvent(new Event("scroll"));
  });
  const layOut = () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return new DOMRect(0, 1000 * (PARTS.indexOf(this.id) + 1) - window.scrollY, 800, 900);
    });
    vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(1000);
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(7000);
  };
  const entries = (el: Element) => [...el.querySelectorAll(".stage-index a")];
  const reading = (el: Element) => entries(el).filter((a) => a.hasAttribute("aria-current")).map((a) => [a.getAttribute("href"), a.getAttribute("aria-current")]);

  it("does not move where he goes on when he reads", async () => {
    layOut();
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    scrollTo(2000);
    expect(reading(el)).toEqual([[href.lesson("full", "two"), "location"]]);
    await go(href.roadmap);
    expect(el.querySelector(".roadmap-continue")?.getAttribute("href")).toBe(href.lesson("full", "one"));
  });

  it("lists its lessons and its other parts in the index, each a link, and only the ones it has", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    const nav = el.querySelector(".stage-index");
    expect(words(document.getElementById(nav?.getAttribute("aria-labelledby") ?? ""))).toBe("Nesta etapa");
    expect(entries(el).map((a) => [a.getAttribute("href"), words(a)])).toEqual([
      [href.lesson("full", "one"), "Título one (não concluída)"],
      [href.lesson("full", "two"), "Título two (não concluída)"],
      [href.section("full", "items"), "Conteúdo selecionado"],
      [href.section("full", "exercise"), "Mão na massa"],
      [href.section("full", "questions"), "Confira o que aprendeu"],
      [href.section("full", "note"), "Suas notas"],
    ]);
    await go(href.stage("short"));
    expect(entries(el).map(words)).toEqual(["Título three (não concluída)", "Suas notas"]);
  });

  it("has no index in a stage in preparation, or that is not there", async () => {
    const el = render(<App stages={[...STAGES, stage({ id: "bare", number: 3, title: "Só extra", items: [item("extra", false)] })]} />);
    for (const id of ["empty", "bare", "nope"]) {
      await go(href.stage(id));
      expect(el.querySelector("h1")).not.toBeNull();
      expect(el.querySelector(".stage-index")).toBeNull();
    }
  });

  it("changes the mark of a lesson in the index as he marks it, in shape and in words", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    const look = () => [words(entries(el)[0]), entries(el)[0]?.querySelector(".state-solid") !== null, words(entries(el)[1])];
    const box = check(el, `${text.stage.marks.lesson}: Título one`);
    expect(look()).toEqual(["Título one (não concluída)", false, "Título two (não concluída)"]);
    click(box);
    expect(look()).toEqual(["Título one (concluída)", true, "Título two (não concluída)"]);
    click(box);
    expect(look()).toEqual(["Título one (não concluída)", false, "Título two (não concluída)"]);
  });

  it("says in the index which part he is reading, as he scrolls", async () => {
    layOut();
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    expect(reading(el)).toEqual([]);
    const seen = [1000, 2000, 3000, 4000, 5000, 6000, 1000].map((y) => {
      scrollTo(y);
      return reading(el);
    });
    const [one, two, ...rest] = entries(el).map((a) => a.getAttribute("href"));
    expect(seen).toEqual([one, two, ...rest, one].map((to) => [[to, "location"]]));
  });

  it("goes from one part to another of the same page, with the focus there and the answers as he left them", async () => {
    const el = render(<App stages={STAGES} />);
    await go(href.stage("full"));
    click(el.querySelector('[aria-controls="answer-q"]'));
    for (const [to, id] of [[href.section("full", "note"), "note"], [href.lesson("full", "one"), "lesson-one"], [href.section("full", "items"), "items"]] as const) {
      await go(to);
      expect([document.activeElement?.id, reading(el)]).toEqual([id, [[to, "location"]]]);
    }
    // A question is in the part of the questions.
    await go(href.part("full", { kind: "question", id: "q" }));
    expect([document.activeElement?.id, reading(el)]).toEqual(["question-q", [[href.section("full", "questions"), "location"]]]);
    expect(el.querySelector("#answer-q")?.hasAttribute("hidden")).toBe(false);
    await go(href.stage("full"));
    expect(document.activeElement).toBe(el.querySelector("main"));
  });
});

const change = (el: Element | null, value: string) => act(() => {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
  el?.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
});

describe("Library", () => {
  const LIBRARY = [
    FULL,
    stage({ id: "short", number: 1, title: "Curta", items: [{ ...item("film", true), type: "video", language: "pt", level: "advanced" }] }),
  ];
  const titles = (el: Element) => [...el.querySelectorAll(".item h2")].map((h) => words(h).replace(` ${text.newTab}`, ""));
  const select = (el: Element, label: string) => document.getElementById([...el.querySelectorAll<HTMLLabelElement>(".field-label")].find((l) => words(l) === label)?.htmlFor ?? "");
  const button = (el: Element, name: string) => [...el.querySelectorAll("main button")].find((b) => words(b).startsWith(name));
  const { labels } = text.library;

  it("lists every item with its stage, and keeps each filter in the address", async () => {
    const el = render(<App stages={LIBRARY} />);
    await go(href.library);
    expect(titles(el)).toEqual(["Item must", "Item extra", "Item film"]);
    expect([...el.querySelectorAll('.item a[href^="#/stages/"]')].map(words)).toEqual(["0. Etapa cheia", "0. Etapa cheia", "1. Curta"]);
    expect(button(el, text.library.clear)?.hasAttribute("disabled")).toBe(true);
    const field = select(el, labels.language);
    field?.focus();
    change(field, "en");
    expect(window.location.hash).toBe("#/library?language=en");
    expect(titles(el)).toEqual(["Item must", "Item extra"]);
    // A filter is not a new page: the focus stays where he is.
    expect(document.activeElement).toBe(field);
    change(select(el, labels.stage), "full");
    expect(window.location.hash).toBe("#/library?language=en&stage=full");
    expect(words(el.querySelector('main [role="status"]'))).toBe("2 de 3 itens");
    change(select(el, labels.language), "");
    expect(window.location.hash).toBe("#/library?stage=full");
  });

  it("opens with the filters of the address, and the menu opens it with none", async () => {
    const el = render(<App stages={LIBRARY} />);
    await go("#/library?stage=short&type=video&level=advanced&language=pt&done=no");
    expect(titles(el)).toEqual(["Item film"]);
    expect([...el.querySelectorAll("select")].map((s) => s.value)).toEqual(["short", "video", "pt", "advanced", "no"]);
    await go(href.library);
    expect(titles(el)).toHaveLength(3);
  });

  it("keeps an item he marks where it is until the filters change", async () => {
    const el = render(<App stages={LIBRARY} />);
    await go("#/library?done=no");
    click(check(el, `${text.stage.marks.item}: Item must`));
    expect(progress.get().state.done.item).toEqual(["must"]);
    expect(titles(el)).toHaveLength(3);
    change(select(el, labels.language), "en");
    expect(titles(el)).toEqual(["Item extra"]);
    change(select(el, labels.done), "yes");
    expect(titles(el)).toEqual(["Item must"]);
  });

  it("says which filter to take off when nothing is left, and takes it off", async () => {
    const el = render(<App stages={LIBRARY} />);
    await go("#/library?stage=full&type=video");
    expect(words(el.querySelector(".empty-state h2"))).toBe(text.library.none.title);
    expect([...el.querySelectorAll(".empty-state button")].map(words)).toEqual(["Tirar Etapa: 0. Etapa cheia (1 item)", "Tirar Tipo: Vídeo (2 itens)"]);
    click(button(el, "Tirar Tipo"));
    expect(window.location.hash).toBe("#/library?stage=full");
    expect(titles(el)).toEqual(["Item must", "Item extra"]);
    expect(document.activeElement).toBe(el.querySelector('main [role="status"]'));

    await go("#/library?stage=full&type=video&level=advanced&done=yes");
    expect(words(el.querySelector(".empty-state p"))).toBe(text.library.none.many);
    click(button(el, text.library.clear));
    expect(window.location.hash).toBe(href.library);
    expect(titles(el)).toHaveLength(3);
  });
});

describe("Library, with many items", () => {
  it("has the same pages, and a filter goes to the first", async () => {
    const many = stage({ id: "many", number: 0, title: "Muitos", items: Array.from({ length: 60 }, (_, i) => ({ ...item(`n${i}`, false), language: i < 30 ? "en" : "pt" })) });
    const el = render(<App stages={[many]} />);
    const look = () => [window.location.hash, words(el.querySelector('main [role="status"]')), el.querySelector(".item")?.id];
    await go("#/library?page=3");
    expect(look()).toEqual(["#/library?page=3", "51 a 60 de 60 itens", "item-n50"]);
    click([...el.querySelectorAll(".pages button")].find((b) => words(b) === "Anterior"));
    expect(look()).toEqual(["#/library?page=2", "26 a 50 de 60 itens", "item-n25"]);
    expect(document.activeElement).toBe(el.querySelector('main [role="status"]'));
    change([...el.querySelectorAll(".library-filters select")][2] ?? null, "pt");
    expect(look()).toEqual(["#/library?language=pt", "1 a 25 de 30 itens (60 ao todo)", "item-n30"]);
  });
});

describe("Glossary", () => {
  const TERMS = [{ id: "token", term: "Token", definition: "Pedaço de texto." }, { id: "llm", term: "LLM", definition: "Prevê o próximo [token](glossary:token)." }, { id: "ai", term: "IA", definition: "Área." }];
  const names = (el: Element) => [...el.querySelectorAll("dt")].map(words);

  it("opens at the term a lesson links to, among all of them in order", async () => {
    const el = render(<App stages={STAGES} terms={TERMS} />);
    await go(href.stage("full"));
    await go(el.querySelector(".lesson .block a")?.getAttribute("href") ?? "");
    expect(names(el)).toEqual(["IA", "LLM", "Token"]);
    expect(document.activeElement).toBe(el.querySelector("#term-token"));
    expect(el.querySelector("#term-llm dd a")?.getAttribute("href")).toBe(href.term("token"));
    expect(el.querySelector('nav [aria-current="page"]')?.getAttribute("href")).toBe(href.glossary);
    await go(href.term("gone"));
    expect(names(el)).toHaveLength(3);
  });

  it("goes to the term again from a link to the one already in the address, and not while he types", async () => {
    const el = render(<App stages={STAGES} terms={TERMS} />);
    // The browser fires popstate for a link on the same page; happy-dom does not. The smoke clicks a real one.
    const follow = (hash: string) => act(async () => {
      window.location.hash = hash;
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.dispatchEvent(new Event("hashchange"));
    });
    await follow(href.term("token"));
    const field = el.querySelector<HTMLInputElement>('input[type="search"]');
    field?.focus();
    change(field, "llm");
    expect([window.location.hash, document.activeElement]).toEqual(["#/glossary/token?q=llm", field]);
    await follow(href.term("token"));
    expect(names(el)).toHaveLength(3);
    expect(document.activeElement).toBe(el.querySelector("#term-token"));
    field?.focus();
    await follow(href.term("token"));
    expect(document.activeElement).toBe(el.querySelector("#term-token"));
  });

  it("takes all that follows the first question mark as the search", async () => {
    const el = render(<App stages={STAGES} terms={TERMS} />);
    await go("#/glossary?q=a?b");
    expect(el.querySelector<HTMLInputElement>('input[type="search"]')?.value).toBe("a?b");
  });

  it("searches as he types, in the address, and says what to do when nothing is found", async () => {
    const el = render(<App stages={STAGES} terms={TERMS} />);
    await go(href.glossary);
    const field = el.querySelector<HTMLInputElement>('input[type="search"]');
    field?.focus();
    change(field, "tok");
    expect(window.location.hash).toBe("#/glossary?q=tok");
    expect(names(el)).toEqual(["Token", "LLM"]);
    expect(document.activeElement).toBe(field);
    change(field, "não há");
    expect(field?.value).toBe("não há");
    expect(words(el.querySelector(".empty-state h2"))).toBe("Nenhum termo com “não há”");
    expect(words(el.querySelector(".empty-state p"))).toBe(text.glossary.none.body);
    click(el.querySelector(".empty-state button"));
    expect(window.location.hash).toBe(href.glossary);
    expect(names(el)).toHaveLength(3);
    expect(document.activeElement).toBe(field);
  });

  describe("with 132 terms", () => {
    const press = (el: Element, name: string) => click([...el.querySelectorAll(".pages button")].find((b) => (b.getAttribute("aria-label") ?? words(b)) === name));
    const look = (el: Element) => [window.location.hash, words(el.querySelector(".glossary-count")), names(el)[0], words(el.querySelector(".pages [aria-current]"))];

    it("shows a page at a time, and goes to the top of the list with each", async () => {
      const el = render(<App stages={STAGES} terms={SAMPLE_TERMS} />);
      await go(href.glossary);
      expect(look(el)).toEqual(["#/glossary", "1 a 25 de 132 termos", "Termo 001", "1"]);
      expect([...el.querySelectorAll(".pages option")].map(words)).toEqual(["10", "25", "50", "100"]);
      press(el, "Próxima");
      expect(look(el)).toEqual(["#/glossary?page=2", "26 a 50 de 132 termos", "Termo 026", "2"]);
      expect(document.activeElement).toBe(el.querySelector(".glossary-count"));
      press(el, "Página 6");
      expect(look(el)).toEqual(["#/glossary?page=6", "126 a 132 de 132 termos", "Termo 126", "6"]);
      expect([...el.querySelectorAll(".pages button:disabled")].map(words)).toEqual(["Próxima"]);
      press(el, "Anterior");
      expect(names(el)[0]).toBe("Termo 101");
    });

    it("keeps the first term he sees with another size, and goes to the first page with a search", async () => {
      const el = render(<App stages={STAGES} terms={SAMPLE_TERMS} />);
      await go("#/glossary?page=3");
      change(el.querySelector(".pages select"), "10");
      expect(look(el)).toEqual(["#/glossary?page=6&size=10", "51 a 60 de 132 termos", "Termo 051", "6"]);
      change(el.querySelector('input[type="search"]'), "termo 0");
      expect(look(el)).toEqual(["#/glossary?size=10&q=termo+0", "1 a 10 de 99 termos (132 ao todo)", "Termo 001", "1"]);
      change(el.querySelector('input[type="search"]'), "termo 13");
      expect([words(el.querySelector(".glossary-count")), el.querySelector(".pages")]).toEqual(["3 de 132 termos", null]);
    });

    it("opens the page of the term a link goes to, and leaves it when he asks for another", async () => {
      const el = render(<App stages={STAGES} terms={SAMPLE_TERMS} />);
      await go(href.term("term-090"));
      expect(look(el)).toEqual(["#/glossary/term-090", "76 a 100 de 132 termos", "Termo 076", "4"]);
      expect(document.activeElement?.id).toBe("term-term-090");
      press(el, "Página 1");
      expect(look(el)).toEqual(["#/glossary/term-090?page=1", "1 a 25 de 132 termos", "Termo 001", "1"]);
      change(el.querySelector('input[type="search"]'), "termo");
      expect(names(el)[0]).toBe("Termo 001");
    });

    it("has no pages while the list fits in the smallest one, and only a size to choose when it fits in one", async () => {
      const el = render(<App stages={STAGES} terms={SAMPLE_TERMS.slice(0, 10)} />);
      await go(href.glossary);
      expect(el.querySelector(".pages")).toBeNull();
      unmount();
      const more = render(<App stages={STAGES} terms={SAMPLE_TERMS.slice(0, 11)} />);
      expect([words(more.querySelector(".glossary-count")), more.querySelectorAll(".pages button:disabled").length]).toEqual(["11 termos", 2]);
    });
  });
});
