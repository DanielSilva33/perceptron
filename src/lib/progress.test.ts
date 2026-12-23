import { describe, expect, it } from "vitest";
import { stages, type ContentItem, type Exercise, type Lesson, type Question, type Stage } from "@/content";
import { stage } from "@/test/stage";
import { createProgress, isNew, KEY, stageProgress, type Kind } from "./progress";
import { parseRoute } from "./router";

/** A storage in memory that can be full or blocked. */
function fakeStorage(saved?: string) {
  const kept = new Map<string, string>(saved === undefined ? [] : [[KEY, saved]]);
  const fake = { kept, room: Infinity, blocked: false, open };
  function open(): Storage {
    if (fake.blocked) throw new DOMException("denied", "SecurityError");
    return {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (v.length > fake.room) throw new DOMException("no room", "QuotaExceededError");
        kept.set(k, v);
      },
    } as Storage;
  }
  return fake;
}

const NONE = { lesson: [], item: [], exercise: [], question: [] };
const NOTHING = { version: 3, done: NONE, finished: {}, places: [], notes: {} };
/** As version 1 saved it. */
const older = (lesson: string[], more: object = {}) => JSON.stringify({ version: 1, done: { ...NONE, lesson }, last: null, notes: {}, ...more });
/** As version 2 saved it. */
const second = (more: object = {}) => JSON.stringify({ version: 2, done: NONE, finished: {}, last: null, notes: {}, ...more });
const NEWER = JSON.stringify({ version: 4, whatever: true });
const reopened = (s: ReturnType<typeof fakeStorage>) => createProgress(s.open).get();
const asides = (s: ReturnType<typeof fakeStorage>) => [...s.kept].filter(([k]) => k !== KEY).map(([, v]) => v);

describe("marks", () => {
  it.each<Kind>(["lesson", "item", "exercise", "question"])("marks and undoes one %s, and nothing else", (kind) => {
    const s = fakeStorage();
    const p = createProgress(s.open);
    p.setDone(kind, "a", true);
    p.setDone(kind, "b", true);
    p.setDone(kind, "b", true);
    expect(reopened(s)).toEqual({ state: { ...NOTHING, done: { ...NOTHING.done, [kind]: ["a", "b"] } }, problem: null });
    p.setDone(kind, "a", false);
    p.setDone(kind, "never", false);
    expect(reopened(s).state.done).toEqual({ ...NOTHING.done, [kind]: ["b"] });
    expect(p.get()).toEqual(reopened(s));
  });

  it("tells who listens, until they stop", () => {
    const p = createProgress(fakeStorage().open);
    let told = 0;
    const stop = p.subscribe(() => { told++; });
    p.setDone("lesson", "a", true);
    stop();
    p.setDone("lesson", "b", true);
    expect(told).toBe(1);
  });
});

describe("the places he marked", () => {
  const PATH = [
    stage({ id: "map", number: 0, title: "O mapa", lessons: [{ id: "a" }, { id: "b" }] as Lesson[], items: [{ id: "extra", essential: false }] as ContentItem[] }),
    stage({ id: "maths", number: 1, title: "A matemática", questions: [{ id: "a" }] as Question[] }),
  ];
  const [A, B, Q] = ["#/stages/map/a", "#/stages/map/b", "#/stages/maths/question:a"];

  it.each([false, true])("are the steps still marked, in the order he marked them (storage blocked: %s)", (blocked) => {
    const s = fakeStorage();
    s.blocked = blocked;
    const p = createProgress(s.open);
    p.follow(PATH);
    const places = () => p.get().state.places;
    p.setDone("lesson", "a", true);
    p.setDone("question", "a", true);
    p.setDone("lesson", "b", true);
    p.setDone("item", "extra", true);
    expect(places()).toEqual([A, Q, B]);
    p.setDone("lesson", "a", false);
    expect(places()).toEqual([Q, B]);
    p.setDone("lesson", "a", true);
    expect(places()).toEqual([Q, B, A]);
    if (!blocked) expect(reopened(s).state.places).toEqual([Q, B, A]);
  });

  it("start with the last place of a save of version 2, and nothing of it is lost", () => {
    const kept = { done: { ...NONE, lesson: ["a", "b"] }, finished: { map: { ...NONE, lesson: ["a", "b"] } }, notes: { map: "nota" } };
    const s = fakeStorage(second({ ...kept, last: "#/stages/maths" }));
    const p = createProgress(s.open);
    expect(p.get()).toEqual({ state: { ...kept, version: 3, places: ["#/stages/maths"] }, problem: null });
    p.follow(PATH);
    p.setDone("question", "a", true);
    expect(reopened(s).state).toMatchObject({ version: 3, places: ["#/stages/maths", Q], notes: kept.notes });
    // The same in a backup, with a last place or none.
    const other = createProgress(fakeStorage().open);
    expect(other.importText(second({ ...kept, last: null }))).toBeNull();
    expect(other.get().state).toEqual({ ...kept, version: 3, places: [] });
  });
});

describe("notes", () => {
  it("keeps one note per stage, and an empty one is gone", () => {
    const s = fakeStorage();
    const p = createProgress(s.open);
    p.setNote("map", "first");
    p.setNote("map", "Revisar: atenção\n\"tokens\" 🧠");
    p.setNote("maths", "x");
    expect(reopened(s).state.notes).toEqual({ map: "Revisar: atenção\n\"tokens\" 🧠", maths: "x" });
    p.setNote("maths", "");
    expect(Object.keys(reopened(s).state.notes)).toEqual(["map"]);
  });
});

describe("stageProgress", () => {
  const id = <T,>(one: string, more: object = {}) => ({ id: one, ...more }) as T;
  const full = stage({
    id: "map", number: 0, title: "O mapa",
    lessons: [id<Lesson>("x")],
    items: [id<ContentItem>("x", { essential: true }), id<ContentItem>("extra", { essential: false })],
    exercise: id<Exercise>("x"),
    questions: [id<Question>("x"), id<Question>("y")],
    complete: true,
  });

  it("is done only when every lesson, essential item, exercise and question is", () => {
    const p = createProgress(fakeStorage().open);
    const now = () => stageProgress(full, p.get().state);
    expect(now()).toEqual({ done: 0, total: 5, hasNew: false, state: "not_started" });
    // The same id in two kinds is two things.
    const steps: [Kind, string][] = [["lesson", "x"], ["item", "x"], ["exercise", "x"], ["question", "x"]];
    steps.forEach(([kind, one], i) => {
      p.setDone(kind, one, true);
      expect(now()).toEqual({ done: i + 1, total: 5, hasNew: false, state: "in_progress" });
    });
    p.setDone("question", "y", true);
    expect(now()).toEqual({ done: 5, total: 5, hasNew: false, state: "done" });
    p.setDone("item", "x", false);
    expect(now()).toEqual({ done: 4, total: 5, hasNew: false, state: "in_progress" });
  });

  it("does not count extra content or marks of another stage", () => {
    const p = createProgress(fakeStorage().open);
    p.setDone("item", "extra", true);
    p.setDone("lesson", "elsewhere", true);
    expect(stageProgress(full, p.get().state)).toEqual({ done: 0, total: 5, hasNew: false, state: "not_started" });
  });

  it("never calls a stage with no content done", () => {
    expect(stageProgress(stage({ id: "trust", number: 12, title: "Confiança" }), NOTHING as never)).toEqual({ done: 0, total: 0, hasNew: false, state: "preparing" });
    expect(stageProgress(stage({ id: "trust", number: 12, title: "Confiança", complete: true }), NOTHING as never).state).toBe("preparing");
  });

  it("calls a stage done when all it has today is marked, with more to be written or not", () => {
    const p = createProgress(fakeStorage().open);
    const part = { ...full, complete: false };
    for (const [kind, one] of [["lesson", "x"], ["item", "x"], ["exercise", "x"], ["question", "x"], ["question", "y"]] as const) p.setDone(kind, one, true);
    expect(stageProgress(part, p.get().state)).toEqual({ done: 5, total: 5, hasNew: false, state: "done" });
  });
});

describe("what is added to a finished stage", () => {
  const lessons = (...ids: string[]) => ids.map((id) => ({ id }) as Lesson);
  const map = (...ids: string[]) => stage({ id: "map", number: 0, title: "O mapa", lessons: lessons(...ids) });
  const had = (...lesson: string[]) => ({ map: { ...NONE, lesson } });
  /** The site opened with the map as it is given, over what is saved. */
  const site = (s: ReturnType<typeof fakeStorage>, now: Stage) => {
    const p = createProgress(s.open);
    p.follow([now]);
    return { p, seen: () => stageProgress(now, p.get().state), fresh: () => now.lessons.filter((l) => isNew({ kind: "lesson", id: l.id }, now, p.get().state)).map((l) => l.id) };
  };

  it("opens the stage again, is new until he marks it, and then belongs to it", () => {
    const s = fakeStorage();
    const before = site(s, map("a"));
    before.p.setDone("lesson", "a", true);
    expect(before.seen()).toEqual({ done: 1, total: 1, hasNew: false, state: "done" });
    expect(reopened(s).state.finished).toEqual(had("a"));

    const { p, seen, fresh } = site(s, map("a", "b", "c"));
    expect([seen(), fresh()]).toEqual([{ done: 1, total: 3, hasNew: true, state: "in_progress" }, ["b", "c"]]);
    p.setDone("lesson", "b", true);
    expect([seen(), fresh()]).toEqual([{ done: 2, total: 3, hasNew: true, state: "in_progress" }, ["c"]]);
    expect(reopened(s).state.finished).toEqual(had("a"));
    p.setDone("lesson", "c", true);
    expect(seen()).toEqual({ done: 3, total: 3, hasNew: false, state: "done" });
    expect(reopened(s).state.finished).toEqual(had("a", "b", "c"));
    expect(site(s, map("a", "b", "c", "d")).fresh()).toEqual(["d"]);
  });

  it("is new in every kind that counts, and never as extra content", () => {
    const s = fakeStorage();
    site(s, map("x")).p.setDone("lesson", "x", true);
    const id = <T,>(more: object = {}) => ({ id: "x", ...more }) as T;
    const grown = { ...map("x"), items: [id<ContentItem>({ essential: true })], exercise: id<Exercise>(), questions: [id<Question>()] };
    const { p } = site(s, grown);
    expect((["lesson", "item", "exercise", "question"] as const).map((kind) => isNew({ kind, id: "x" }, grown, p.get().state))).toEqual([false, true, true, true]);
    expect(site(s, { ...map("x"), items: [id<ContentItem>({ essential: false })] }).seen()).toEqual({ done: 1, total: 1, hasNew: false, state: "done" });
  });

  it("is not new in a stage he never finished, or whose finish he took back", () => {
    const s = fakeStorage();
    const { p } = site(s, map("a", "b"));
    p.setDone("lesson", "a", true);
    expect(site(s, map("a", "b", "c")).seen()).toEqual({ done: 1, total: 3, hasNew: false, state: "in_progress" });
    p.setDone("lesson", "b", true);
    expect(reopened(s).state.finished).toEqual(had("a", "b"));
    p.setDone("lesson", "b", false);
    expect(reopened(s).state.finished).toEqual({});
    expect(site(s, map("a", "b", "c")).fresh()).toEqual([]);
  });

  it("stays new when he undoes something older", () => {
    const s = fakeStorage();
    site(s, map("a")).p.setDone("lesson", "a", true);
    const { p, seen, fresh } = site(s, map("a", "b"));
    p.setDone("lesson", "a", false);
    expect([seen(), fresh()]).toEqual([{ done: 0, total: 2, hasNew: true, state: "in_progress" }, ["b"]]);
  });

  it("keeps the finish of a stage that lost what was left to do, and says nothing of one left with nothing", () => {
    const s = fakeStorage();
    site(s, map("a", "b")).p.setDone("lesson", "a", true);
    expect(site(s, map("a")).seen().state).toBe("done");
    expect(reopened(s).state.finished).toEqual(had("a"));
    expect(site(s, map()).seen()).toEqual({ done: 0, total: 0, hasNew: false, state: "preparing" });
    expect(reopened(s).state.finished).toEqual(had("a"));
  });

  it("does not make a tab with the older site and one with the newer write in turns", () => {
    const s = fakeStorage();
    const old = site(s, map("a"));
    old.p.setDone("lesson", "a", true);
    const now = site(s, map("a", "b"));
    now.p.setDone("lesson", "b", true);
    const saved = s.kept.get(KEY);
    old.p.refresh();
    now.p.refresh();
    expect(s.kept.get(KEY)).toBe(saved);
    expect(reopened(s).state.finished).toEqual(had("a", "b"));
  });

  it("reads a save of version 1: who had marked its only lesson had finished the stage", () => {
    const s = fakeStorage(older(["four-names"], { last: "#/stages/map", notes: { map: "nota" } }));
    const { p, seen, fresh } = site(s, map("four-names", "b", "c"));
    expect([seen(), fresh()]).toEqual([{ done: 1, total: 3, hasNew: true, state: "in_progress" }, ["b", "c"]]);
    expect(p.get()).toEqual({ state: { version: 3, done: { ...NONE, lesson: ["four-names"] }, finished: had("four-names"), places: ["#/stages/map"], notes: { map: "nota" } }, problem: null });
    p.setNote("map", "outra");
    expect(reopened(s)).toEqual(p.get());
    const none = site(fakeStorage(older([])), map("four-names", "b"));
    expect([none.seen().state, none.fresh()]).toEqual(["not_started", []]);
    // The same in a backup.
    const other = site(fakeStorage(), map("four-names", "b"));
    expect(other.p.importText(older(["four-names"]))).toBeNull();
    expect(other.fresh()).toEqual(["b"]);
  });

  it("comes back from a backup", () => {
    const s = fakeStorage();
    site(s, map("a")).p.setDone("lesson", "a", true);
    const other = site(fakeStorage(), map("a", "b"));
    expect(other.p.importText(createProgress(s.open).exportText())).toBeNull();
    expect(other.fresh()).toEqual(["b"]);
  });

  it("works with the storage blocked", () => {
    const s = fakeStorage();
    s.blocked = true;
    const { p, seen } = site(s, map("a"));
    p.setDone("lesson", "a", true);
    expect([seen().state, p.get().state.finished]).toEqual(["done", had("a")]);
    p.setDone("lesson", "a", false);
    expect([seen().state, p.get().state.finished]).toEqual(["not_started", {}]);
  });
});

describe("progress saved when the site had thirteen stages", () => {
  // The stages' ids as they were then, with their titles. An id is what a note and the last place are saved under.
  const THEN = {
    map: "O mapa", maths: "A matemática necessária", learning: "Como a máquina aprende", "neural-networks": "Redes neurais",
    "text-to-numbers": "O texto vira números", transformers: "Transformers", training: "O treino em escala",
    assistant: "De autocompletar a assistente", answering: "Como ele responde", memory: "Memória e conhecimento",
    agents: "Agentes e código", trust: "Confiança", build: "Construir",
  };
  const saved = older(["four-names"], { last: "#/stages/agents", notes: THEN });

  it("still belongs to the same stages, and the new ones start with nothing", () => {
    const { state, problem } = createProgress(fakeStorage(saved).open).get();
    expect(problem).toBeNull();
    const withNote = stages.filter((s) => state.notes[s.id] !== undefined);
    expect(withNote.map((s) => [s.id, s.title])).toEqual(Object.entries(THEN));
    expect(withNote.map((s) => state.notes[s.id])).toEqual(withNote.map((s) => s.title));
    expect(stages.filter((s) => !withNote.includes(s)).map((s) => [s.number, s.id])).toEqual([[10, "everyday"], [14, "brain"]]);
    expect(parseRoute(state.places[0] ?? "")).toEqual({ name: "stage", id: "agents" });
    expect(stages.filter((s) => stageProgress(s, state).done > 0).map((s) => s.id)).toEqual(["map"]);
  });
});

describe("export and import", () => {
  function filled() {
    const s = fakeStorage();
    const p = createProgress(s.open);
    p.follow([stage({ id: "map", number: 0, title: "O mapa", lessons: [{ id: "a" }, { id: "z" }] as Lesson[] })]);
    p.setDone("lesson", "a", true);
    p.setDone("question", "q", true);
    p.setNote("map", "nota");
    return { s, p };
  }

  it("brings everything back in another browser, in place of what was there", () => {
    const { p } = filled();
    const s = fakeStorage();
    const other = createProgress(s.open);
    other.setDone("lesson", "b", true);
    expect(other.importText(p.exportText())).toBeNull();
    expect(other.get()).toEqual(p.get());
    expect(reopened(s)).toEqual(p.get());
  });

  const file = (changes: object) => JSON.stringify({ ...NOTHING, ...changes });
  it.each<[string, string, string]>([
    ["an empty file", "", "broken"],
    ["a cut file", file({}).slice(0, -5), "broken"],
    ["null", "null", "broken"],
    ["a list", "[]", "broken"],
    ["another JSON", '{"name":"x"}', "broken"],
    ["no version", file({ version: undefined }), "broken"],
    ["a version that is not a number", file({ version: "2" }), "broken"],
    ["version zero", file({ version: 0 }), "broken"],
    ["a missing kind", file({ done: { lesson: [] } }), "broken"],
    ["an id that is not one", file({ done: { ...NOTHING.done, item: ["ok", 3] } }), "broken"],
    ["a place outside the site", file({ places: ["#/stages/map", "javascript:alert(1)"] }), "broken"],
    ["no word of the places", file({ places: undefined }), "broken"],
    ["a last place of version 2 outside the site", second({ last: "javascript:alert(1)" }), "broken"],
    ["a note that is not text", file({ notes: { map: 1 } }), "broken"],
    ["a note under a name that is no id", '{"version":3,"done":{"lesson":[],"item":[],"exercise":[],"question":[]},"finished":{},"places":[],"notes":{"__proto__":"x"}}', "broken"],
    ["no word of what is finished", file({ finished: undefined }), "broken"],
    ["a finished stage that lacks a kind", file({ finished: { map: { lesson: [] } } }), "broken"],
    ["a finished stage under a name that is no id", file({ finished: { "O mapa": NONE } }), "broken"],
    ["a newer version", NEWER, "newer"],
  ])("refuses %s, says why and changes nothing", (_name, text, why) => {
    const { s, p } = filled();
    const before = { seen: p.get(), kept: [...s.kept] };
    expect(p.importText(text)).toBe(why);
    expect(p.get()).toEqual(before.seen);
    expect([...s.kept]).toEqual(before.kept);
  });

  it("changes nothing when the backup cannot be saved", () => {
    const big = createProgress(fakeStorage().open);
    big.setNote("map", "x".repeat(1000));
    const { s, p } = filled();
    const before = p.get();
    s.room = 500;
    expect(p.importText(big.exportText())).toBe("full");
    expect(p.get()).toEqual(before);
    s.blocked = true;
    expect(p.importText(big.exportText())).toBe("blocked");
    expect(p.get()).toEqual(before);
    s.blocked = false;
    expect(reopened(s)).toEqual(before);
  });
});

describe("a storage that fails", () => {
  it("goes on in memory when it is blocked, says so, and saves everything once it can", () => {
    const s = fakeStorage();
    s.blocked = true;
    const p = createProgress(s.open);
    expect(p.get()).toEqual({ state: NOTHING, problem: "blocked" });
    p.setDone("lesson", "a", true);
    p.setNote("map", "nota");
    expect(p.get()).toEqual({ state: { ...NOTHING, done: { ...NOTHING.done, lesson: ["a"] }, notes: { map: "nota" } }, problem: "blocked" });
    expect(JSON.parse(p.exportText())).toEqual(p.get().state);
    s.blocked = false;
    p.setDone("lesson", "b", true);
    expect(p.get().problem).toBeNull();
    expect(reopened(s).state).toEqual({ ...NOTHING, done: { ...NOTHING.done, lesson: ["a", "b"] }, notes: { map: "nota" } });
  });

  it("says it is full, keeps what was saved and shows what was not", () => {
    const s = fakeStorage();
    const p = createProgress(s.open);
    p.setDone("lesson", "a", true);
    s.room = 0;
    p.setDone("lesson", "b", true);
    expect(p.get()).toMatchObject({ state: { done: { lesson: ["a", "b"] } }, problem: "full" });
    expect(reopened(s).state.done.lesson).toEqual(["a"]);
  });

  it("keeps a broken state aside, once, and goes on", () => {
    const s = fakeStorage("{not json");
    const p = createProgress(s.open);
    expect(p.get()).toEqual({ state: NOTHING, problem: "unreadable" });
    expect(asides(s)).toEqual([]);
    p.setDone("lesson", "a", true);
    p.setDone("lesson", "b", true);
    expect(asides(s)).toEqual(["{not json"]);
    expect(p.get().problem).toBe("unreadable");
    expect(reopened(s)).toMatchObject({ state: { done: { lesson: ["a", "b"] } }, problem: null });
  });

  it("does not write over a broken state that it cannot keep aside", () => {
    const s = fakeStorage("{not json");
    s.room = 0;
    const p = createProgress(s.open);
    p.setDone("lesson", "a", true);
    expect(p.get().problem).toBe("full");
    expect([...s.kept]).toEqual([[KEY, "{not json"]]);
  });

  it("never writes over the state of a newer site, not even with a backup", () => {
    const s = fakeStorage(NEWER);
    const p = createProgress(s.open);
    expect(p.get().problem).toBe("outdated");
    p.setDone("lesson", "a", true);
    expect(p.importText(JSON.stringify(NOTHING))).toBe("outdated");
    expect(p.get()).toMatchObject({ state: { done: { lesson: ["a"] } }, problem: "outdated" });
    expect([...s.kept]).toEqual([[KEY, NEWER]]);
  });
});

describe("two tabs", () => {
  it("does not lose what the other one saved", () => {
    const s = fakeStorage();
    const one = createProgress(s.open);
    const two = createProgress(s.open);
    one.setDone("lesson", "a", true);
    two.setDone("lesson", "b", true);
    expect(two.get().state.done.lesson).toEqual(["a", "b"]);
    one.refresh();
    expect(one.get()).toEqual(two.get());
  });
});
