import { describe, expect, it } from "vitest";
import { stages, type ContentItem, type Exercise, type Lesson, type Question } from "@/content";
import { stage } from "@/test/stage";
import { createProgress, KEY, stageProgress, type Kind } from "./progress";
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

const NOTHING = { version: 1, done: { lesson: [], item: [], exercise: [], question: [] }, last: null, notes: {} };
const NEWER = JSON.stringify({ version: 2, whatever: true });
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

describe("last place and notes", () => {
  it("keeps the last place", () => {
    const s = fakeStorage();
    const p = createProgress(s.open);
    p.setLast("#/stages/map");
    p.setLast("#/stages/maths");
    expect(reopened(s).state).toEqual({ ...NOTHING, last: "#/stages/maths" });
  });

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
    expect(now()).toEqual({ done: 0, total: 5, full: 5, state: "not_started" });
    // The same id in two kinds is two things.
    const steps: [Kind, string][] = [["lesson", "x"], ["item", "x"], ["exercise", "x"], ["question", "x"]];
    steps.forEach(([kind, one], i) => {
      p.setDone(kind, one, true);
      expect(now()).toEqual({ done: i + 1, total: 5, full: 5, state: "in_progress" });
    });
    p.setDone("question", "y", true);
    expect(now()).toEqual({ done: 5, total: 5, full: 5, state: "done" });
    p.setDone("item", "x", false);
    expect(now()).toEqual({ done: 4, total: 5, full: 5, state: "in_progress" });
  });

  it("does not count extra content or marks of another stage", () => {
    const p = createProgress(fakeStorage().open);
    p.setDone("item", "extra", true);
    p.setDone("lesson", "elsewhere", true);
    expect(stageProgress(full, p.get().state)).toEqual({ done: 0, total: 5, full: 5, state: "not_started" });
  });

  it("never calls a stage with no content done", () => {
    expect(stageProgress(stage({ id: "trust", number: 12, title: "Confiança" }), NOTHING as never)).toEqual({ done: 0, total: 0, full: 1, state: "preparing" });
    expect(stageProgress(stage({ id: "trust", number: 12, title: "Confiança", complete: true }), NOTHING as never).state).toBe("preparing");
  });

  it("never calls a stage done while its content is not complete, however much is marked", () => {
    const p = createProgress(fakeStorage().open);
    const part = { ...full, complete: false };
    expect(stageProgress(part, p.get().state)).toEqual({ done: 0, total: 5, full: 6, state: "not_started" });
    for (const [kind, one] of [["lesson", "x"], ["item", "x"], ["item", "extra"], ["exercise", "x"], ["question", "x"], ["question", "y"]] as const) p.setDone(kind, one, true);
    expect(stageProgress(part, p.get().state)).toEqual({ done: 5, total: 5, full: 6, state: "in_progress" });
    expect(stageProgress(full, p.get().state).state).toBe("done");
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
  const saved = JSON.stringify({ ...NOTHING, done: { ...NOTHING.done, lesson: ["four-names"] }, last: "#/stages/agents", notes: THEN });

  it("still belongs to the same stages, and the new one starts with nothing", () => {
    const { state, problem } = createProgress(fakeStorage(saved).open).get();
    expect(problem).toBeNull();
    const withNote = stages.filter((s) => state.notes[s.id] !== undefined);
    expect(withNote.map((s) => [s.id, s.title])).toEqual(Object.entries(THEN));
    expect(withNote.map((s) => state.notes[s.id])).toEqual(withNote.map((s) => s.title));
    expect(stages.filter((s) => !withNote.includes(s)).map((s) => [s.number, s.id])).toEqual([[10, "everyday"]]);
    expect(parseRoute(state.last ?? "")).toEqual({ name: "stage", id: "agents" });
    expect(stages.filter((s) => stageProgress(s, state).done > 0).map((s) => s.id)).toEqual(["map"]);
  });
});

describe("export and import", () => {
  function filled() {
    const s = fakeStorage();
    const p = createProgress(s.open);
    p.setDone("lesson", "a", true);
    p.setDone("question", "q", true);
    p.setLast("#/stages/map");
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
    ["a last place outside the site", file({ last: "javascript:alert(1)" }), "broken"],
    ["a note that is not text", file({ notes: { map: 1 } }), "broken"],
    ["a note under a name that is no id", '{"version":1,"done":{"lesson":[],"item":[],"exercise":[],"question":[]},"last":null,"notes":{"__proto__":"x"}}', "broken"],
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
